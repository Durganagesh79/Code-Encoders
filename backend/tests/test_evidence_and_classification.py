import pytest

from app.schemas import Priority, RequirementCategory, RequirementItem, RequirementStatus
from app.services.evidence_validator import (
    find_exact_substring,
    validate_requirements_evidence,
)
from app.services.missing_detector import detect_missing_information
from app.services.vague_detector import detect_vague_terms_deterministic


def test_exact_substring_verification():
    source = "Build a modern e-commerce website with payment integration."
    quote, verified = find_exact_substring(source, "with payment integration")
    assert verified is True
    assert quote == "with payment integration"


def test_case_insensitive_recovers_exact_original_slice():
    source = "Build a Modern E-Commerce Website."
    quote, verified = find_exact_substring(source, "modern e-commerce website")
    assert verified is True
    assert quote == "Modern E-Commerce Website"


def test_rejects_fabricated_or_paraphrased_evidence():
    source = "Build a portfolio website for my studio."
    reqs = [
        RequirementItem(
            id="REQ-001",
            item="User login system",
            category=RequirementCategory.FUNCTIONALITY,
            status=RequirementStatus.CONFIRMED,
            evidence="users must log in with email and password",
            explanation="AI hallucinated login requirement.",
            priority=Priority.HIGH,
        )
    ]
    validated = validate_requirements_evidence(source, reqs)
    assert validated[0].evidence is None
    assert validated[0].evidence_verified is False
    assert validated[0].needs_review is True
    assert validated[0].status == RequirementStatus.UNCLEAR


def test_rejects_short_partial_word_substring_false_match():
    source = "We are starting a project soon."
    quote, verified = find_exact_substring(source, "art")
    assert verified is False
    assert quote is None


def test_missing_requirement_always_null_evidence():
    source = "Build a portfolio website."
    reqs = [
        RequirementItem(
            id="REQ-001",
            item="Number of pages",
            category=RequirementCategory.SCOPE,
            status=RequirementStatus.MISSING,
            evidence="should not persist",
            explanation="",
            priority=Priority.HIGH,
        )
    ]
    validated = validate_requirements_evidence(source, reqs)
    assert validated[0].evidence is None
    assert validated[0].evidence_verified is False


def test_vague_detector_context_awareness():
    vague_text = "Build a fast, modern, scalable website."
    terms = detect_vague_terms_deterministic(vague_text)
    found = {t.term.lower() for t in terms}
    assert "fast" in found
    assert "modern" in found
    assert "scalable" in found

    quantified_text = "Build a fast website loading under 2 seconds and scalable to 10,000 concurrent users."
    quantified_terms = detect_vague_terms_deterministic(quantified_text)
    quantified_found = {t.term.lower() for t in quantified_terms}
    assert "fast" not in quantified_found
    assert "scalable" not in quantified_found


def test_missing_detector_domain_relevance():
    portfolio = "Build a 5-page portfolio website with Home, About, Projects, Services and Contact pages."
    missing = detect_missing_information(portfolio, [])
    labels = [m.item.lower() for m in missing]
    assert not any("payment" in label for label in labels)
    assert not any("number of pages" in label for label in labels)

