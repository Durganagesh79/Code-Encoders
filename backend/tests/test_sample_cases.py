from app.schemas import RequirementStatus
from app.services.ai_engine import run_project_analysis


def test_sample_case_a_vague_website_request():
    result = run_project_analysis("Build a modern website quickly.", demo_mode=True)
    confirmed_items = {r.item.lower() for r in result.requirements if r.status == RequirementStatus.CONFIRMED}
    unclear_items = {r.item.lower() for r in result.requirements if r.status == RequirementStatus.UNCLEAR}
    missing_items = {m.item.lower() for m in result.missing_information}
    vague_words = {v.term.lower() for v in result.vague_terms}

    assert any("website" in item for item in confirmed_items)
    assert "modern" in vague_words
    assert "quickly" in vague_words
    assert any("visual design" in item for item in unclear_items)
    assert any("delivery timeframe" in item for item in unclear_items)
    assert any("page" in item for item in missing_items)

    # Every confirmed/unclear item must have verified substring evidence
    for req in result.requirements:
        if req.status in (RequirementStatus.CONFIRMED, RequirementStatus.UNCLEAR):
            assert req.evidence is not None
            assert req.evidence in result.original_request


def test_sample_case_b_named_five_page_portfolio():
    text = "Build a 5-page portfolio website with Home, About, Projects, Services and Contact pages."
    result = run_project_analysis(text, demo_mode=True)
    confirmed_items = {r.item.lower() for r in result.requirements if r.status == RequirementStatus.CONFIRMED}
    missing_items = {m.item.lower() for m in result.missing_information}

    assert any("portfolio" in item for item in confirmed_items)
    assert any("5-page" in item or "page count" in item for item in confirmed_items)
    assert any("named pages" in item for item in confirmed_items)
    assert not any("payment" in item for item in missing_items)


def test_sample_case_c_ecommerce_with_deadline_missing_provider():
    text = (
        "Build an e-commerce website with payment integration and mobile responsiveness. "
        "Deliver by January 15, 2027."
    )
    result = run_project_analysis(text, demo_mode=True)
    confirmed_items = {r.item.lower() for r in result.requirements if r.status == RequirementStatus.CONFIRMED}
    missing_items = {m.item.lower() for m in result.missing_information}

    assert any("e-commerce" in item for item in confirmed_items)
    assert any("payment integration" in item for item in confirmed_items)
    assert any("mobile responsiveness" in item for item in confirmed_items)
    assert any("deadline" in item for item in confirmed_items)
    assert any("payment provider" in item for item in missing_items)


def test_sample_case_d_student_mobile_app():
    text = "Create a beautiful, user-friendly mobile application for students."
    result = run_project_analysis(text, demo_mode=True)
    confirmed_items = {r.item.lower() for r in result.requirements if r.status == RequirementStatus.CONFIRMED}
    vague_words = {v.term.lower() for v in result.vague_terms}
    missing_items = {m.item.lower() for m in result.missing_information}

    assert any("mobile application" in item for item in confirmed_items)
    assert any("target audience" in item for item in confirmed_items)
    assert "beautiful" in vague_words
    assert "user-friendly" in vague_words
    assert any("functional" in item for item in missing_items)

