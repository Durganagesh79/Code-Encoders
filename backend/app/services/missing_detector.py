from __future__ import annotations

import re
from typing import List
from ..schemas import (
    MissingInfoItem,
    Priority,
    RequirementCategory,
    RequirementItem,
    RequirementStatus,
)


def _has_text(text: str, pattern: str) -> bool:
    return bool(re.search(pattern, text, flags=re.IGNORECASE))


def _already_covered(
    keywords: List[str],
    requirements: List[RequirementItem],
    missing_items: List[MissingInfoItem],
) -> bool:
    for req in requirements:
        haystack = f"{req.item} {req.explanation}".lower()
        if req.status == RequirementStatus.CONFIRMED and any(k in haystack for k in keywords):
            return True
    for item in missing_items:
        haystack = item.item.lower()
        if any(k in haystack for k in keywords):
            return True
    return False


def detect_missing_information(
    original_request: str,
    requirements: List[RequirementItem],
    existing_missing: List[MissingInfoItem] | None = None,
) -> List[MissingInfoItem]:
    """
    Identify applicable missing project decisions using domain-relevance rules.
    Does not force irrelevant categories (e.g., payment gateway for a simple portfolio
    or page count for a headless backend REST API).
    """
    missing: List[MissingInfoItem] = list(existing_missing or [])
    lower = original_request.lower()

    is_api_or_backend = _has_text(
        lower,
        r"\b(rest\s+api|graphql\s+api|backend\s+(?:service|api)|microservice|cli\s+tool|sdk|webhook\s+service)\b",
    ) and not _has_text(lower, r"\b(website|web\s+app|portal|dashboard|mobile\s+app|ui|frontend)\b")

    is_ecommerce = _has_text(
        lower, r"\b(e-?commerce|online\s+store|clothing\s+store|checkout|shopping\s+cart|product\s+catalog)\b"
    )
    has_payment_mention = _has_text(
        lower, r"\b(payment|checkout|stripe|paypal|razorpay|square|adyen|billing|donation|subscriptions?)\b"
    )
    is_app_or_saas = _has_text(
        lower,
        r"\b(mobile\s+app(?:lication)?|saas|dashboard|portal|management\s+system|crm|lms|booking\s+platform|marketplace)\b",
    )
    has_page_count = _has_text(
        lower,
        r"\b(\d+\s*[- ]?(?:pages?|screens?)|home,\s*about|screens?\s*(?::|include|list)|pages?\s*(?::|include)|single[-\s]?page|landing\s+page)\b",
    )
    has_specific_date = _has_text(
        lower,
        r"\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:,?\s*\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}/\d{1,2}/\d{2,4}|\b(?:within|in)\s+\d+\s+(?:weeks?|months?|days?)\b|\bQ[1-4]\s+\d{4}\b",
    )
    has_vague_time = _has_text(
        lower, r"\b(asap|as soon as possible|quickly|next month|soon)\b"
    )
    has_budget = _has_text(
        lower,
        r"(?:[\$€£₹]\s*\d[\d,]*(?:\.\d+)?[kKmM]?|\bbudget\b\s*(?:of|is|:)?\s*[\$€£₹]?\s*\d|\b\d+[kKmM]?\s*(?:usd|eur|gbp|inr)\b)",
    )
    has_content_ownership = _has_text(
        lower,
        r"\b(i will provide|client will provide|we will provide|we will supply|we have all content|provided by (?:us|client)|copywriting|product images|content ownership|client-supplied)\b",
    )
    has_tech_stack = _has_text(
        lower,
        r"\b(react(?:\s+native)?|next\.?js|vue|angular|svelte|flutter|shopify|wordpress|woocommerce|webflow|python|node\.?js|express|django|fastapi|flask|go|rust|java|spring|rails|laravel|postgresql|postgres|mysql|mongodb|firebase|supabase|aws|gcp|azure|ios\s+and\s+android|ios|android)\b",
    )
    has_acceptance = _has_text(
        lower,
        r"\b(acceptance criteria|uat|sign[- ]?off|qa|test plan|unit\s+tests?|e2e\s+tests?|end-to-end\s+tests?|automated\s+tests?|wcag|core\s+web\s+vitals)\b",
    )
    has_design_refs = _has_text(
        lower,
        r"\b(figma|design system|brand guidelines|style guide|wireframe|reference\s+(?:site|app)s?|mockups?)\b",
    )

    def add_if_missing(
        keywords: List[str],
        item: str,
        category: RequirementCategory,
        why_relevant: str,
        priority: Priority,
    ) -> None:
        if not _already_covered(keywords, requirements, missing):
            missing.append(
                MissingInfoItem(
                    id=f"MIS-{len(missing) + 1:03d}",
                    item=item,
                    category=category,
                    why_relevant=why_relevant,
                    priority=priority,
                )
            )

    # 1. Scope: Page count / screen inventory (skip for headless backend APIs)
    if not is_api_or_backend and not has_page_count:
        add_if_missing(
            ["page count", "number of pages", "screens", "sitemap", "landing page"],
            "Number of pages or screens" if not is_app_or_saas else "Detailed screen list and user flows",
            RequirementCategory.SCOPE,
            "Estimating build effort and navigation structure requires knowing the exact pages or screens.",
            Priority.HIGH,
        )

    # 1b. Scope: API endpoints / data schema (for headless backend APIs without endpoint list)
    if is_api_or_backend and not _has_text(lower, r"\b(endpoints?|routes?|openapi|swagger|schema|crud)\b"):
        add_if_missing(
            ["endpoint", "api contract", "schema"],
            "API endpoint list and data schemas",
            RequirementCategory.SCOPE,
            "Backend API scope requires an explicit list of endpoints, payloads, and authentication rules.",
            Priority.HIGH,
        )

    # 2. Functionality: Payment provider (ONLY when payment or commerce is relevant)
    if (has_payment_mention or is_ecommerce) and not _has_text(
        lower, r"\b(stripe|paypal|razorpay|square|shopify payments|adyen|braintree)\b"
    ):
        add_if_missing(
            ["payment provider", "payment gateway"],
            "Payment provider / gateway selection",
            RequirementCategory.FUNCTIONALITY,
            "Payment integration is requested or implied, but the gateway (e.g., Stripe, PayPal, Razorpay) is unspecified.",
            Priority.HIGH,
        )

    # 3. Functionality: Detailed feature list if app/SaaS request is brief and lacks concrete features
    if is_app_or_saas and len(original_request.split()) < 45 and not _has_text(
        lower,
        r"\b(role|csv|attendance|exam|reminder|offline|notification|booking|calendar|inventory|invoice|chat|analytics|export|search|filter)\b",
    ):
        add_if_missing(
            ["detailed functionality", "core features", "functional"],
            "Detailed functional feature list",
            RequirementCategory.FUNCTIONALITY,
            "Core workflows, user actions, and data management features need explicit definition.",
            Priority.HIGH,
        )

    # 4. Timeline: Delivery deadline (only missing if neither explicit date nor vague time exists)
    if not has_specific_date and not has_vague_time:
        add_if_missing(
            ["deadline", "delivery date", "timeline"],
            "Target delivery deadline",
            RequirementCategory.TIMELINE,
            "No target launch date or delivery timeframe was provided.",
            Priority.HIGH,
        )

    # 5. Design references / branding (skip for headless backend APIs)
    if not is_api_or_backend and not has_design_refs:
        add_if_missing(
            ["design reference", "branding", "style guide", "figma"],
            "Design references and brand guidelines",
            RequirementCategory.DESIGN,
            "Logo, color palette, typography, or reference sites help align visual expectations.",
            Priority.MEDIUM,
        )

    # 6. Content ownership (skip for headless backend APIs)
    if not is_api_or_backend and not has_content_ownership:
        add_if_missing(
            ["content ownership", "copywriting", "assets", "images"],
            "Content and media ownership",
            RequirementCategory.CONTENT,
            "Clarifies who supplies copy, imagery, legal pages, and product/domain data.",
            Priority.MEDIUM,
        )

    # 7. Budget
    if not has_budget:
        add_if_missing(
            ["budget"],
            "Project budget range",
            RequirementCategory.SCOPE,
            "Helps align technical architecture and scope tradeoffs with available budget.",
            Priority.MEDIUM,
        )

    # 8. Technical preferences / hosting
    if not has_tech_stack:
        add_if_missing(
            ["technology", "tech stack", "hosting", "platform"],
            "Technology stack and hosting preferences",
            RequirementCategory.TECHNICAL,
            "Determines platform constraints, CMS/framework choice, and deployment ownership.",
            Priority.MEDIUM,
        )

    # 9. Acceptance criteria
    if not has_acceptance:
        add_if_missing(
            ["acceptance", "testing", "approval"],
            "Acceptance criteria and review process",
            RequirementCategory.ACCEPTANCE,
            "Defines how completion, QA testing, and final client sign-off will be measured.",
            Priority.MEDIUM,
        )

    return [
        m.model_copy(update={"id": f"MIS-{idx:03d}"})
        for idx, m in enumerate(missing, start=1)
    ]
