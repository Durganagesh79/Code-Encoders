from fastapi.testclient import TestClient

from app.main import create_app

client = TestClient(create_app())


def test_pdf_export_returns_valid_pdf():
    analysis_res = client.post(
        "/api/analyze",
        json={
            "request_text": "Build a 5-page portfolio website with Home, About, Projects, Services and Contact pages.",
            "demo_mode": True,
        },
    )
    assert analysis_res.status_code == 200
    analysis = analysis_res.json()

    pdf_res = client.post("/api/export/pdf", json={"analysis": analysis})
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert pdf_res.content[:4] == b"%PDF"
    assert len(pdf_res.content) > 1000

    client.delete(f"/api/history/{analysis['analysis_id']}")

