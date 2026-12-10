from __future__ import annotations

from typing import List
from ..schemas import (
    ClarificationQuestion,
    MissingInfoItem,
    Priority,
    RequirementCategory,
    RequirementItem,
    RequirementStatus,
    VagueTerm,
)
from .vague_detector import infer_vague_category


def _normalize(text: str) -> str:
    return " ".join(text.lower().strip("?.").split())


def _is_near_duplicate(q_text: str, existing: List[ClarificationQuestion]) -> bool:
    norm = _normalize(q_text)
    words = set(norm.split())
    for item in existing:
        other = _normalize(item.question)
        if norm == other:
            return True
        other_words = set(other.split())
        if words and other_words:
            overlap = len(words & other_words) / max(len(words), len(other_words))
            if overlap >= 0.72:
                return True
    return False


def generate_clarification_questions(
    requirements: List[RequirementItem],
    vague_terms: List[VagueTerm],
    missing_info: List[MissingInfoItem],
    existing_questions: List[ClarificationQuestion] | None = None,
) -> List[ClarificationQuestion]:
    """
    Build a prioritized, non-duplicate list of clarification questions
    directly anchored to unclear requirements, vague terms, and missing decisions.
    """
    questions: List[ClarificationQuestion] = []

    def add_question(
        q_text: str,
        related_req_id: str | None,
        category: RequirementCategory,
        priority: Priority,
        reason: str,
    ) -> None:
        cleaned = q_text.strip()
        if not cleaned:
            return
        if not cleaned.endswith("?"):
            cleaned += "?"
        if _is_near_duplicate(cleaned, questions):
            return
        questions.append(
            ClarificationQuestion(
                question_id=f"Q-{len(questions) + 1:03d}",
                question=cleaned,
                related_requirement_id=related_req_id,
                category=category,
                priority=priority,
                reason=reason,
            )
        )

    # 1. Seed from AI-generated Stage 2 questions if provided
    for q in existing_questions or []:
        add_question(
            q.question,
            q.related_requirement_id,
            q.category,
            q.priority,
            q.reason,
        )

    # 2. Convert missing high/medium decisions into crisp questions
    missing_templates = {
        "payment provider": "Which payment provider(s) (for example Stripe, PayPal, or Razorpay) should be integrated?",
        "page": "What is the required page or screen count, and what are the exact section names?",
        "screen": "Which specific screens and user flows need to be included in the initial release?",
        "endpoint": "Which API endpoints, request/response schemas, and auth methods are required?",
        "deadline": "What is the exact target delivery date or launch milestone schedule?",
        "design reference": "Could you share 2–3 design references or existing brand guidelines we should follow?",
        "content": "Who will provide the written copy, images, and legal/policy pages before launch?",
        "budget": "What is the target budget range or milestone structure for this project?",
        "technology": "Do you have preferred technologies, CMS, or hosting platforms, or should we recommend an option?",
        "acceptance": "How will final testing, browser/device verification, and project sign-off be handled?",
        "detailed functional": "Which core user workflows and features are mandatory for the first release?",
    }

    for item in missing_info:
        lower = item.item.lower()
        q_text = None
        for key, template in missing_templates.items():
            if key in lower:
                q_text = template
                break
        if not q_text:
            q_text = f"Could you clarify the requirements for: {item.item}?"

        add_question(
            q_text=q_text,
            related_req_id=None,
            category=item.category,
            priority=item.priority,
            reason=item.why_relevant,
        )

    # 3. Convert vague terms into specific clarification questions
    for term in vague_terms:
        linked_req = next(
            (
                r.id
                for r in requirements
                if r.status == RequirementStatus.UNCLEAR
                and r.evidence
                and term.evidence.lower() in r.evidence.lower()
            ),
            None,
        )
        vague_cat = infer_vague_category(term.term)
        priority = (
            Priority.HIGH
            if vague_cat == RequirementCategory.TIMELINE
            else Priority.MEDIUM
        )
        add_question(
            q_text=term.suggested_question,
            related_req_id=linked_req,
            category=vague_cat,
            priority=priority,
            reason=f'Clarifies vague wording "{term.term}": {term.decision_needed}',
        )

    # Sort High -> Medium -> Low
    order = {Priority.HIGH: 0, Priority.MEDIUM: 1, Priority.LOW: 2}
    questions.sort(key=lambda q: order[q.priority])

    return [
        q.model_copy(update={"question_id": f"Q-{idx:03d}"})
        for idx, q in enumerate(questions, start=1)
    ]
