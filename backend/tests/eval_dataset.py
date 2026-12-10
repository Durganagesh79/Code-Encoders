"""
Small manually labelled evaluation dataset for BriefReady extraction quality.
Run directly with: python -m tests.eval_dataset
"""
from dataclasses import dataclass
from typing import List

from app.schemas import RequirementStatus
from app.services.ai_engine import run_project_analysis


@dataclass
class LabeledExample:
    name: str
    request: str
    expected_confirmed_keywords: List[str]
    expected_vague_terms: List[str]
    expected_missing_keywords: List[str]


LABELED_DATASET: List[LabeledExample] = [
    LabeledExample(
        name="TEST A - Vague Website",
        request="Build a modern website quickly.",
        expected_confirmed_keywords=["website"],
        expected_vague_terms=["modern", "quickly"],
        expected_missing_keywords=["page"],
    ),
    LabeledExample(
        name="TEST B - 5-Page Portfolio",
        request="Build a 5-page portfolio website with Home, About, Projects, Services and Contact pages.",
        expected_confirmed_keywords=["portfolio", "5-page", "named pages"],
        expected_vague_terms=[],
        expected_missing_keywords=["deadline"],
    ),
    LabeledExample(
        name="TEST C - E-commerce + Deadline",
        request="Build an e-commerce website with payment integration and mobile responsiveness. Deliver by January 15, 2027.",
        expected_confirmed_keywords=["e-commerce", "payment integration", "mobile responsiveness", "deadline"],
        expected_vague_terms=[],
        expected_missing_keywords=["payment provider"],
    ),
    LabeledExample(
        name="TEST D - Student Mobile App",
        request="Create a beautiful, user-friendly mobile application for students.",
        expected_confirmed_keywords=["mobile application", "target audience"],
        expected_vague_terms=["beautiful", "user-friendly"],
        expected_missing_keywords=["functional"],
    ),
]


def evaluate() -> dict:
    total_confirmed = 0
    matched_confirmed = 0
    total_vague = 0
    matched_vague = 0
    total_missing = 0
    matched_missing = 0
    evidence_checked = 0
    evidence_valid = 0

    for case in LABELED_DATASET:
        result = run_project_analysis(case.request, demo_mode=True)
        conf_texts = [
            r.item.lower() for r in result.requirements if r.status == RequirementStatus.CONFIRMED
        ]
        vague_texts = [v.term.lower() for v in result.vague_terms]
        missing_texts = [m.item.lower() for m in result.missing_information]

        for kw in case.expected_confirmed_keywords:
            total_confirmed += 1
            if any(kw in t for t in conf_texts):
                matched_confirmed += 1

        for vt in case.expected_vague_terms:
            total_vague += 1
            if any(vt in t for t in vague_texts):
                matched_vague += 1

        for mk in case.expected_missing_keywords:
            total_missing += 1
            if any(mk in t for t in missing_texts):
                matched_missing += 1

        for r in result.requirements:
            if r.status in (RequirementStatus.CONFIRMED, RequirementStatus.UNCLEAR):
                evidence_checked += 1
                if r.evidence and r.evidence in result.original_request and r.evidence_verified:
                    evidence_valid += 1

    return {
        "confirmed_recall": round(matched_confirmed / max(1, total_confirmed), 3),
        "vague_recall": round(matched_vague / max(1, total_vague), 3),
        "missing_recall": round(matched_missing / max(1, total_missing), 3),
        "evidence_validity": round(evidence_valid / max(1, evidence_checked), 3),
    }


if __name__ == "__main__":
    print(evaluate())

