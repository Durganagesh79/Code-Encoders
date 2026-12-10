from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import List
from ..schemas import (
    BriefSection,
    ClarificationQuestion,
    DISCLAIMER_TEXT,
    DeliverableItem,
    DeliverableStatus,
    MissingInfoItem,
    ProjectBrief,
    ProjectInfo,
    RequirementCategory,
    RequirementItem,
    RequirementStatus,
    VagueTerm,
)


def build_deliverables_checklist(
    requirements: List[RequirementItem],
    missing_info: List[MissingInfoItem],
    project_info: ProjectInfo,
) -> List[DeliverableItem]:
    """
    Build an interactive deliverables checklist separated into:
    A. Confirmed deliverables
    B. Decisions awaiting clarification
    C. Additional optional suggestions (clearly labeled, never marked as agreed scope)
    """
    items: List[DeliverableItem] = []

    for req in requirements:
        if req.status == RequirementStatus.CONFIRMED and not req.needs_review:
            items.append(
                DeliverableItem(
                    id=f"DEL-{len(items) + 1:03d}",
                    task_name=req.item,
                    description=f"Confirmed from client request: \"{req.evidence or req.explanation}\"",
                    related_requirement=req.id,
                    status=DeliverableStatus.CONFIRMED,
                    category=req.category,
                    completed=False,
                )
            )
        elif req.status == RequirementStatus.UNCLEAR or (req.status == RequirementStatus.CONFIRMED and req.needs_review):
            items.append(
                DeliverableItem(
                    id=f"DEL-{len(items) + 1:03d}",
                    task_name=f"Clarify: {req.item}",
                    description=req.explanation,
                    related_requirement=req.id,
                    status=DeliverableStatus.AWAITING_CLARIFICATION,
                    category=req.category,
                    completed=False,
                )
            )

    for mis in missing_info:
        items.append(
            DeliverableItem(
                id=f"DEL-{len(items) + 1:03d}",
                task_name=f"Confirm decision: {mis.item}",
                description=mis.why_relevant,
                related_requirement=None,
                status=DeliverableStatus.AWAITING_CLARIFICATION,
                category=mis.category,
                completed=False,
            )
        )

    # Optional non-binding industry suggestions (never presented as confirmed scope)
    ptype = (project_info.project_type or "").lower()
    suggestions = [
        (
            "Setup staging preview environment",
            "Optional recommendation: provide a staging URL for client review prior to production launch.",
            RequirementCategory.ACCEPTANCE,
        ),
        (
            "Basic SEO metadata & favicon setup",
            "Optional recommendation: configure page titles, descriptions, and OpenGraph tags.",
            RequirementCategory.TECHNICAL,
        ),
    ]
    if "e-commerce" in ptype or "store" in ptype:
        suggestions.append(
            (
                "Order confirmation & test transaction checklist",
                "Optional recommendation: verify sandbox checkout flows before enabling live payments.",
                RequirementCategory.ACCEPTANCE,
            )
        )

    for title, desc, cat in suggestions:
        items.append(
            DeliverableItem(
                id=f"DEL-{len(items) + 1:03d}",
                task_name=title,
                description=desc,
                related_requirement=None,
                status=DeliverableStatus.OPTIONAL_SUGGESTION,
                category=cat,
                completed=False,
            )
        )

    return items


def build_project_brief(
    analysis_id: str,
    project_info: ProjectInfo,
    requirements: List[RequirementItem],
    vague_terms: List[VagueTerm],
    missing_info: List[MissingInfoItem],
    questions: List[ClarificationQuestion],
    deliverables: List[DeliverableItem],
) -> ProjectBrief:
    """
    Generate the 14-section editable project brief.
    STRICT RULE:
    - Confirmed scope uses ONLY confirmed requirements.
    - Unspecified fields explicitly say 'To be confirmed.'
    - Unclear items are tagged 'Requires clarification.'
    """
    now = datetime.now(timezone.utc).isoformat()
    brief_id = f"brief-{uuid.uuid4().hex[:10]}"

    def confirmed_for(*cats: RequirementCategory) -> List[str]:
        return [
            f"{r.item} (Evidence: \"{r.evidence}\")" if r.evidence else r.item
            for r in requirements
            if r.status == RequirementStatus.CONFIRMED
            and not r.needs_review
            and r.category in cats
        ]

    def unclear_for(*cats: RequirementCategory) -> List[str]:
        return [
            f"Requires clarification: {r.item} — {r.explanation}"
            for r in requirements
            if (r.status == RequirementStatus.UNCLEAR or (r.status == RequirementStatus.CONFIRMED and r.needs_review))
            and r.category in cats
        ]

    confirmed_all = [
        f"{r.item} (Evidence: \"{r.evidence}\")" if r.evidence else r.item
        for r in requirements
        if r.status == RequirementStatus.CONFIRMED and not r.needs_review
    ]

    pages_items = [
        f"{r.item} (Evidence: \"{r.evidence}\")" if r.evidence else r.item
        for r in requirements
        if r.status == RequirementStatus.CONFIRMED
        and not r.needs_review
        and r.category in (RequirementCategory.SCOPE, RequirementCategory.DELIVERABLE)
        and (
            "page" in r.item.lower()
            or "screen" in r.item.lower()
            or "home" in r.item.lower()
            or "endpoint" in r.item.lower()
        )
    ]

    func_confirmed = confirmed_for(RequirementCategory.FUNCTIONALITY)
    func_unclear = unclear_for(RequirementCategory.FUNCTIONALITY)

    design_confirmed = confirmed_for(RequirementCategory.DESIGN)
    design_unclear = unclear_for(RequirementCategory.DESIGN)

    tech_confirmed = confirmed_for(RequirementCategory.TECHNICAL)
    tech_unclear = unclear_for(RequirementCategory.TECHNICAL)

    client_resp = [
        f"{r.item} (Evidence: \"{r.evidence}\")" if r.evidence else r.item
        for r in requirements
        if r.status == RequirementStatus.CONFIRMED
        and r.category in (RequirementCategory.RESPONSIBILITY, RequirementCategory.CONTENT)
    ]

    timeline_confirmed = confirmed_for(RequirementCategory.TIMELINE)
    timeline_unclear = unclear_for(RequirementCategory.TIMELINE)

    acceptance_confirmed = confirmed_for(RequirementCategory.ACCEPTANCE)
    acceptance_unclear = unclear_for(RequirementCategory.ACCEPTANCE)

    deliverables_confirmed = [
        d.task_name for d in deliverables if d.status == DeliverableStatus.CONFIRMED
    ]

    unresolved_items: List[str] = []
    seen_unresolved: set[str] = set()
    for r in requirements:
        key = r.item.lower().strip()
        if r.status == RequirementStatus.UNCLEAR or (r.status == RequirementStatus.CONFIRMED and r.needs_review):
            seen_unresolved.add(key)
            unresolved_items.append(
                f"Requires clarification: {r.item} (Source: \"{r.evidence}\")"
                if r.evidence
                else f"Requires clarification: {r.item}"
            )
        elif r.status == RequirementStatus.MISSING and key not in seen_unresolved:
            seen_unresolved.add(key)
            unresolved_items.append(f"To be confirmed: {r.item}")
    for m in missing_info:
        key = m.item.lower().strip()
        if key not in seen_unresolved:
            seen_unresolved.add(key)
            unresolved_items.append(f"To be confirmed: {m.item} — {m.why_relevant}")

    clarification_notes = [
        f"[{q.priority.value.upper()}] {q.question}" for q in questions
    ]

    overview_parts = [
        f"Project Title: {project_info.project_title}",
        f"Project Type: {project_info.project_type or 'To be confirmed.'}",
        f"Target Audience: {project_info.target_audience or 'To be confirmed.'}",
    ]

    sections: List[BriefSection] = [
        BriefSection(
            id="overview",
            heading="1. Project Overview",
            content="Summary derived strictly from explicitly stated project details.",
            items=overview_parts,
            status_tag="confirmed" if project_info.project_type else "to_be_confirmed",
        ),
        BriefSection(
            id="objective",
            heading="2. Project Objective",
            content=project_info.main_objective or "To be confirmed.",
            items=[],
            status_tag="confirmed" if project_info.main_objective else "to_be_confirmed",
        ),
        BriefSection(
            id="confirmed-scope",
            heading="3. Confirmed Scope",
            content=(
                "Only requirements explicitly evidenced in the client request are listed below."
                if confirmed_all
                else "To be confirmed."
            ),
            items=confirmed_all or ["To be confirmed."],
            status_tag="confirmed" if confirmed_all else "to_be_confirmed",
        ),
        BriefSection(
            id="pages-screens",
            heading="4. Pages and Screens",
            content="Explicitly named pages or screens." if pages_items else "To be confirmed.",
            items=pages_items or ["To be confirmed."],
            status_tag="confirmed" if pages_items else "to_be_confirmed",
        ),
        BriefSection(
            id="functional-requirements",
            heading="5. Functional Requirements",
            content=(
                "Confirmed functional capabilities and items requiring clarification."
                if (func_confirmed or func_unclear)
                else "To be confirmed."
            ),
            items=(func_confirmed + func_unclear) or ["To be confirmed."],
            status_tag="confirmed"
            if func_confirmed and not func_unclear
            else ("requires_clarification" if func_unclear else "to_be_confirmed"),
        ),
        BriefSection(
            id="design-requirements",
            heading="6. Design Requirements",
            content=(
                "Design expectations stated in the request."
                if (design_confirmed or design_unclear)
                else "To be confirmed."
            ),
            items=(design_confirmed + design_unclear) or ["To be confirmed."],
            status_tag="requires_clarification"
            if design_unclear
            else ("confirmed" if design_confirmed else "to_be_confirmed"),
        ),
        BriefSection(
            id="technical-constraints",
            heading="7. Technical Constraints",
            content=(
                "Technical constraints explicitly mentioned."
                if (tech_confirmed or tech_unclear)
                else "To be confirmed."
            ),
            items=(tech_confirmed + tech_unclear) or ["To be confirmed."],
            status_tag="confirmed"
            if tech_confirmed
            else ("requires_clarification" if tech_unclear else "to_be_confirmed"),
        ),
        BriefSection(
            id="deliverables",
            heading="8. Deliverables",
            content=(
                "Agreed deliverables directly supported by confirmed requirements."
                if deliverables_confirmed
                else "To be confirmed."
            ),
            items=deliverables_confirmed or ["To be confirmed."],
            status_tag="confirmed" if deliverables_confirmed else "to_be_confirmed",
        ),
        BriefSection(
            id="client-responsibilities",
            heading="9. Client Responsibilities",
            content=(
                "Assets or actions the client explicitly committed to provide."
                if client_resp
                else "To be confirmed."
            ),
            items=client_resp or ["To be confirmed."],
            status_tag="confirmed" if client_resp else "to_be_confirmed",
        ),
        BriefSection(
            id="developer-responsibilities",
            heading="10. Developer Responsibilities",
            content="Implementation of confirmed deliverables once unresolved scope decisions are verified. Detailed engineering responsibilities: To be confirmed.",
            items=deliverables_confirmed or ["To be confirmed."],
            status_tag="requires_clarification" if unresolved_items else "confirmed",
        ),
        BriefSection(
            id="timeline-milestones",
            heading="11. Timeline and Milestones",
            content=(
                "Confirmed timeline commitments or vague timing phrases requiring a fixed date."
                if (timeline_confirmed or timeline_unclear)
                else "To be confirmed."
            ),
            items=(timeline_confirmed + timeline_unclear) or ["To be confirmed."],
            status_tag="confirmed"
            if timeline_confirmed and not timeline_unclear
            else ("requires_clarification" if timeline_unclear else "to_be_confirmed"),
        ),
        BriefSection(
            id="acceptance-criteria",
            heading="12. Acceptance Criteria",
            content=(
                "Explicit completion and testing criteria."
                if (acceptance_confirmed or acceptance_unclear)
                else "To be confirmed."
            ),
            items=(acceptance_confirmed + acceptance_unclear) or ["To be confirmed."],
            status_tag="confirmed"
            if acceptance_confirmed
            else ("requires_clarification" if acceptance_unclear else "to_be_confirmed"),
        ),
        BriefSection(
            id="unresolved-decisions",
            heading="13. Unresolved Decisions",
            content=(
                "Items marked 'Requires clarification' or 'To be confirmed' must be resolved before final sign-off."
                if unresolved_items
                else "No unresolved decisions detected."
            ),
            items=unresolved_items or ["None."],
            status_tag="requires_clarification" if unresolved_items else "confirmed",
        ),
        BriefSection(
            id="clarification-notes",
            heading="14. Clarification Notes",
            content=(
                "Questions prepared for the client discovery follow-up."
                if clarification_notes
                else "No additional clarification questions."
            ),
            items=clarification_notes or ["None."],
            status_tag="notes",
        ),
    ]

    return ProjectBrief(
        brief_id=brief_id,
        analysis_id=analysis_id,
        project_title=project_info.project_title,
        generated_at=now,
        updated_at=now,
        disclaimer=DISCLAIMER_TEXT,
        sections=sections,
        original_sections=[s.model_copy(deep=True) for s in sections],
    )

