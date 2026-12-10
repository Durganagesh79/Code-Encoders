from __future__ import annotations

import re
from typing import List, Optional, Tuple
from ..schemas import RequirementItem, RequirementStatus, VagueTerm


def find_exact_substring(original_text: str, quote: Optional[str]) -> Tuple[Optional[str], bool]:
    """
    Verify that `quote` is an actual substring of `original_text`.
    Returns (canonical_verbatim_quote, is_verified).
    """
    if not quote or not quote.strip():
        return None, False

    candidate = quote.strip().strip('"\'“”‘’')
    if len(candidate) < 2 or not any(ch.isalnum() for ch in candidate):
        return None, False

    if candidate in original_text:
        # Guard against short single-word substrings matching inside a different word
        if " " not in candidate and len(candidate) <= 5 and candidate.isalnum():
            bounded = re.search(rf"\b{re.escape(candidate)}\b", original_text)
            if not bounded:
                return None, False
        return candidate, True

    # Allow case-insensitive match ONLY if it maps back to an exact slice of original_text
    if " " not in candidate and candidate.isalnum():
        pattern = re.compile(rf"\b{re.escape(candidate)}\b", re.IGNORECASE)
    else:
        pattern = re.compile(re.escape(candidate), re.IGNORECASE)
    match = pattern.search(original_text)
    if match:
        return original_text[match.start() : match.end()], True

    # Allow normalized whitespace match ONLY if we can recover the exact slice
    words = candidate.split()
    if len(words) > 1:
        ws_pattern = re.compile(r"\s+".join(re.escape(w) for w in words), re.IGNORECASE)
        ws_match = ws_pattern.search(original_text)
        if ws_match:
            return original_text[ws_match.start() : ws_match.end()], True

    return None, False


def validate_requirements_evidence(
    original_request: str, requirements: List[RequirementItem]
) -> List[RequirementItem]:
    """
    Enforce BriefReady's evidence traceability rule:
    - Missing requirements must have evidence=None.
    - Confirmed/unclear requirements must have an exact verified substring of original_request.
    - Unsupported quotations are rejected, flagged for human review, and NEVER allowed to
      remain classified as `confirmed` (downgraded to `unclear` so unverified claims never
      enter confirmed scope).
    """
    validated: List[RequirementItem] = []

    for idx, req in enumerate(requirements, start=1):
        req_id = req.id or f"REQ-{idx:03d}"

        if req.status == RequirementStatus.MISSING:
            validated.append(
                req.model_copy(
                    update={
                        "id": req_id,
                        "evidence": None,
                        "evidence_verified": False,
                        "needs_review": False,
                        "explanation": req.explanation
                        or "This information was not specified in the original request.",
                    }
                )
            )
            continue

        matched_quote, is_verified = find_exact_substring(original_request, req.evidence)
        if is_verified and matched_quote:
            validated.append(
                req.model_copy(
                    update={
                        "id": req_id,
                        "evidence": matched_quote,
                        "evidence_verified": True,
                        "needs_review": False,
                    }
                )
            )
        else:
            # Reject unsupported quotation, flag for review, and prevent unverified claims
            # from remaining `confirmed` in downstream scope/brief/deliverables.
            validated.append(
                req.model_copy(
                    update={
                        "id": req_id,
                        "status": RequirementStatus.UNCLEAR,
                        "evidence": None,
                        "evidence_verified": False,
                        "needs_review": True,
                        "explanation": (
                            f"{req.explanation} [Unverified quote rejected: downgraded from confirmed and flagged for human review against original request.]"
                        ).strip(),
                    }
                )
            )

    return validated


def validate_vague_terms_evidence(
    original_request: str, terms: List[VagueTerm]
) -> List[VagueTerm]:
    """Keep only vague terms whose evidence maps to an exact substring of original_request."""
    verified: List[VagueTerm] = []
    for idx, item in enumerate(terms, start=1):
        matched, ok = find_exact_substring(original_request, item.evidence)
        if ok and matched:
            verified.append(
                item.model_copy(
                    update={
                        "id": item.id or f"VAG-{idx:03d}",
                        "evidence": matched,
                        "evidence_verified": True,
                    }
                )
            )
    return verified
