from unittest.mock import patch
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


app = create_app()
client = TestClient(app)


def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert "gemini_configured" in body
    assert body["database"] == "ok"


def test_reject_empty_and_whitespace_requests():
    res_empty = client.post("/api/analyze", json={"request_text": ""})
    assert res_empty.status_code == 422

    res_ws = client.post("/api/analyze", json={"request_text": "     \n\t  "})
    assert res_ws.status_code == 422

    res_short = client.post("/api/analyze", json={"request_text": "hi"})
    assert res_short.status_code == 422


def test_missing_api_key_returns_clear_503_when_not_demo():
    no_key_settings = Settings(gemini_api_key="")
    with patch("app.routers.analyze.get_settings", return_value=no_key_settings):
        res = client.post(
            "/api/analyze",
            json={"request_text": "Build a modern website for my bakery.", "demo_mode": False},
        )
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "API_KEY_MISSING"


def test_demo_analysis_history_brief_and_delete_lifecycle():
    res = client.post(
        "/api/analyze",
        json={
            "request_text": "Build a modern e-commerce website with payment integration and finish ASAP.",
            "demo_mode": True,
        },
    )
    assert res.status_code == 200
    data = res.json()
    analysis_id = data["analysis_id"]
    brief_id = data["brief"]["brief_id"]
    assert data["analysis_mode"] == "demo"
    assert len(data["brief"]["sections"]) == 14

    # History contains the newly created analysis
    hist_res = client.get("/api/history")
    assert hist_res.status_code == 200
    assert any(item["analysis_id"] == analysis_id for item in hist_res.json())

    # Rename analysis
    ren_res = client.patch(
        f"/api/history/{analysis_id}",
        json={"project_title": "Acme Clothing Store"},
    )
    assert ren_res.status_code == 200
    assert ren_res.json()["project_title"] == "Acme Clothing Store"

    # Update brief
    sections = data["brief"]["sections"]
    sections[1]["content"] = "Updated client objective confirmed in kickoff call."
    brief_res = client.put(
        f"/api/brief/{brief_id}",
        json={"project_title": "Acme Clothing Store", "sections": sections},
    )
    assert brief_res.status_code == 200
    assert brief_res.json()["sections"][1]["content"] == "Updated client objective confirmed in kickoff call."

    # Delete analysis
    del_res = client.delete(f"/api/history/{analysis_id}")
    assert del_res.status_code == 200
    assert del_res.json()["deleted"] is True


def test_mocked_gemini_two_stage_pipeline_and_invalid_output_recovery():
    mock_settings = Settings(gemini_api_key="test-fake-key", gemini_model="gemini-2.5-flash")

    stage1_json = {
        "project_info": {
            "project_title": "Client Booking Portal",
            "project_type": "Web Portal",
            "main_objective": "Allow clients to book appointments online.",
            "target_audience": "Salon clients",
        },
        "requirements": [
            {
                "id": "REQ-001",
                "item": "Online appointment booking",
                "category": "functionality",
                "status": "confirmed",
                "evidence": "book appointments online",
                "explanation": "Explicitly requested.",
                "priority": "high",
                "confidence": 0.95,
            },
            {
                "id": "REQ-002",
                "item": "Hallucinated Stripe billing",
                "category": "functionality",
                "status": "confirmed",
                "evidence": "Stripe subscription billing",
                "explanation": "Should be rejected by evidence validator.",
                "priority": "high",
                "confidence": 0.9,
            },
        ],
        "vague_terms": [],
    }
    stage2_json = {
        "missing_information": [
            {
                "item": "Calendar sync preference",
                "category": "technical",
                "why_relevant": "Determines Google/Outlook calendar integration scope.",
                "priority": "medium",
            }
        ],
        "clarification_questions": [
            {
                "question": "Which calendar provider should appointments sync with?",
                "related_requirement_id": "REQ-001",
                "category": "technical",
                "priority": "medium",
                "reason": "Clarifies integration requirement.",
            }
        ],
    }

    with patch("app.routers.analyze.get_settings", return_value=mock_settings), patch(
        "app.services.ai_engine._call_gemini_json",
        side_effect=[stage1_json, stage2_json],
    ):
        res = client.post(
            "/api/analyze",
            json={
                "request_text": "Build a modern portal so salon clients can book appointments online.",
                "demo_mode": False,
            },
        )

    assert res.status_code == 200
    body = res.json()
    assert body["analysis_mode"] == "gemini"
    req1 = next(r for r in body["requirements"] if r["item"] == "Online appointment booking")
    req2 = next(r for r in body["requirements"] if r["item"] == "Hallucinated Stripe billing")
    assert req1["evidence_verified"] is True
    assert req1["evidence"] == "book appointments online"
    assert req2["evidence_verified"] is False
    assert req2["evidence"] is None
    assert req2["needs_review"] is True
    assert req2["status"] == "unclear"

    confirmed_scope = body["brief"]["sections"][2]["items"]
    assert all("Hallucinated Stripe billing" not in item for item in confirmed_scope)
    confirmed_deliv = [d["task_name"] for d in body["deliverables"] if d["status"] == "confirmed"]
    assert "Hallucinated Stripe billing" not in confirmed_deliv

    # Cleanup
    client.delete(f"/api/history/{body['analysis_id']}")


def test_save_gemini_api_key_writes_env_and_rejects_placeholder(tmp_path):
    from app.config import save_gemini_api_key

    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=your_gemini_api_key\nGEMINI_MODEL=gemini-2.5-flash\n", encoding="utf-8")

    updated = save_gemini_api_key("AIzaSyDummyKeyForUnitTest123456", env_path=env_file)
    assert "AIzaSyDummyKeyForUnitTest123456" in env_file.read_text(encoding="utf-8")
    assert updated is not None

    res_bad = client.post("/api/settings/api-key", json={"api_key": "your_gemini_api_key"})
    assert res_bad.status_code == 422
    assert res_bad.json()["detail"]["code"] == "INVALID_KEY_FORMAT"


