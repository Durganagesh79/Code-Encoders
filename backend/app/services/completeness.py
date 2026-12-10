from __future__ import annotations

from typing import Dict, List
from ..schemas import (
    COMPLETENESS_EXPLANATION,
    CompletenessCategory,
    CompletenessSummary,
    MissingInfoItem,
    Priority,
    RequirementCategory,
    RequirementItem,
    RequirementStatus,
)

CATEGORY_LABELS: Dict[RequirementCategory, str] = {
    RequirementCategory.SCOPE: "Scope & Pages",
    RequirementCategory.FUNCTIONALITY: "Functionality",
    RequirementCategory.DESIGN: "Design & UX",
    RequirementCategory.CONTENT: "Content & Assets",
    RequirementCategory.TIMELINE: "Timeline",
    RequirementCategory.RESPONSIBILITY: "Responsibilities",
    RequirementCategory.ACCEPTANCE: "Acceptance Criteria",
    RequirementCategory.TECHNICAL: "Technical Constraints",
}


def calculate_completeness(
    requirements: List[RequirementItem],
    missing_info: List[MissingInfoItem],
) -> CompletenessSummary:
    """
    Transparent, documented completeness scoring across applicable categories:
    - Confirmed requirement (with verified evidence) = 1.0 credit
    - Unclear requirement = 0.35 credit
    - Missing item (deduplicated between requirements and missing_info) = 0.0 credit
    Irrelevant categories (no items at all) are marked applicable=False and excluded from penalty.
    """
    categories_out: List[CompletenessCategory] = []
    applicable_scores: List[int] = []
    seen_missing_keys: set[str] = set()

    for cat, label in CATEGORY_LABELS.items():
        cat_reqs = [r for r in requirements if r.category == cat]
        if cat == RequirementCategory.SCOPE:
            cat_reqs = cat_reqs + [
                r for r in requirements if r.category == RequirementCategory.DELIVERABLE
            ]

        req_missing = [r for r in cat_reqs if r.status == RequirementStatus.MISSING]
        req_missing_names = {r.item.lower().strip() for r in req_missing}

        cat_missing = [
            m
            for m in missing_info
            if m.category == cat and m.item.lower().strip() not in req_missing_names
        ]

        confirmed_count = sum(
            1
            for r in cat_reqs
            if r.status == RequirementStatus.CONFIRMED and not r.needs_review
        )
        unclear_count = sum(
            1
            for r in cat_reqs
            if r.status == RequirementStatus.UNCLEAR or (r.status == RequirementStatus.CONFIRMED and r.needs_review)
        )
        missing_count = len(req_missing) + len(cat_missing)

        for r in req_missing:
            seen_missing_keys.add(r.item.lower().strip())
        for m in cat_missing:
            seen_missing_keys.add(m.item.lower().strip())

        total = confirmed_count + unclear_count + missing_count
        if total == 0:
            categories_out.append(
                CompletenessCategory(
                    category=cat,
                    label=label,
                    score=100,
                    applicable=False,
                    confirmed_count=0,
                    unclear_count=0,
                    missing_count=0,
                )
            )
            continue

        weighted = confirmed_count * 1.0 + unclear_count * 0.35
        score = max(0, min(100, round((weighted / total) * 100)))
        applicable_scores.append(score)
        categories_out.append(
            CompletenessCategory(
                category=cat,
                label=label,
                score=score,
                applicable=True,
                confirmed_count=confirmed_count,
                unclear_count=unclear_count,
                missing_count=missing_count,
            )
        )

    overall = (
        round(sum(applicable_scores) / len(applicable_scores))
        if applicable_scores
        else 0
    )

    high_req_names = {
        r.item.lower().strip()
        for r in requirements
        if r.status in (RequirementStatus.UNCLEAR, RequirementStatus.MISSING)
        and r.priority == Priority.HIGH
    }
    high_missing_only = sum(
        1
        for m in missing_info
        if m.priority == Priority.HIGH and m.item.lower().strip() not in high_req_names
    )
    unresolved_high = len(high_req_names) + high_missing_only

    return CompletenessSummary(
        score=overall,
        unresolved_high_priority=unresolved_high,
        explanation=COMPLETENESS_EXPLANATION,
        categories=categories_out,
    )
