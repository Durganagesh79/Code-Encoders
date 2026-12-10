from __future__ import annotations

import re
from dataclasses import dataclass
from typing import List
from ..schemas import RequirementCategory, VagueTerm


@dataclass(frozen=True)
class VagueRule:
    pattern: str
    term_label: str
    unclear_item_label: str
    category: RequirementCategory
    why_vague: str
    decision_needed: str
    suggested_question: str
    concrete_bypass_pattern: str = ""


VAGUE_RULES: List[VagueRule] = [
    VagueRule(
        pattern=r"\bmodern\b",
        term_label="Modern",
        unclear_item_label="Visual design style ('modern')",
        category=RequirementCategory.DESIGN,
        why_vague="The client has not specified the desired visual style, layout direction, or design references.",
        decision_needed="Visual design style, typography, color direction, and reference websites.",
        suggested_question="Could you share two or three websites whose visual design style you prefer?",
        concrete_bypass_pattern=r"\b(?:figma|design\s+system|style\s+guide|brand\s+guidelines)\b",
    ),
    VagueRule(
        pattern=r"\bsimple\b",
        term_label="Simple",
        unclear_item_label="Simplicity scope ('simple')",
        category=RequirementCategory.SCOPE,
        why_vague="Simplicity can mean minimal pages, minimal navigation, or reduced feature scope.",
        decision_needed="Clarify whether 'simple' refers to visual minimalism or limited functionality.",
        suggested_question="When you say simple, do you mean minimal visual layout, fewer pages, or a streamlined feature set?",
    ),
    VagueRule(
        pattern=r"\battractive\b",
        term_label="Attractive",
        unclear_item_label="Aesthetic expectations ('attractive')",
        category=RequirementCategory.DESIGN,
        why_vague="Aesthetic quality is subjective without brand guidelines or sample references.",
        decision_needed="Brand colors, imagery style, and visual benchmark references.",
        suggested_question="Do you have brand colors, a logo, or reference examples that show the look you find attractive?",
    ),
    VagueRule(
        pattern=r"\bbeautiful\b",
        term_label="Beautiful",
        unclear_item_label="Visual design expectations ('beautiful')",
        category=RequirementCategory.DESIGN,
        why_vague="Visual appeal is subjective and gives no measurable UI or branding criteria.",
        decision_needed="Visual direction, design system preferences, or reference screens.",
        suggested_question="Could you share 2–3 apps or websites with a visual style you consider a good fit?",
    ),
    VagueRule(
        pattern=r"\buser[-\s]?friendly\b",
        term_label="User-friendly",
        unclear_item_label="Usability expectations ('user-friendly')",
        category=RequirementCategory.DESIGN,
        why_vague="Usability expectations depend on specific workflows, onboarding, and accessibility goals.",
        decision_needed="Key user journeys, accessibility targets, and ease-of-use priorities.",
        suggested_question="Which user actions need to be effortless, and are there specific usability or accessibility requirements?",
    ),
    VagueRule(
        pattern=r"\bprofessional\b",
        term_label="Professional",
        unclear_item_label="Brand tone & visual style ('professional')",
        category=RequirementCategory.DESIGN,
        why_vague="Tone and visual expectations vary widely across industries.",
        decision_needed="Brand tone, layout formality, and trust elements (e.g., case studies, certifications).",
        suggested_question="Are there competitor or industry websites that represent the professional tone you want?",
    ),
    VagueRule(
        pattern=r"\bfast\b",
        term_label="Fast",
        unclear_item_label="Performance target ('fast')",
        category=RequirementCategory.TECHNICAL,
        why_vague="No concrete performance target, page load budget, or latency metric is defined.",
        decision_needed="Target page load speed or measurable performance benchmarks.",
        suggested_question="Do you have specific page load speed targets or performance benchmarks (e.g., Core Web Vitals)?",
        concrete_bypass_pattern=r"(?:<\s*\d+\s*(?:ms|s|sec|seconds)|under\s+\d+\s*(?:ms|s|sec|seconds)|fast[-\s]?food)",
    ),
    VagueRule(
        pattern=r"\bquickly\b",
        term_label="Quickly",
        unclear_item_label="Delivery timeframe ('quickly')",
        category=RequirementCategory.TIMELINE,
        why_vague="Does not establish a calendar deadline, milestone schedule, or launch date.",
        decision_needed="Target launch date and delivery milestones.",
        suggested_question="What exact target delivery date or timeframe are you aiming for?",
    ),
    VagueRule(
        pattern=r"\b(?:as\s+soon\s+as\s+possible|asap)\b",
        term_label="ASAP / As soon as possible",
        unclear_item_label="Delivery deadline ('ASAP')",
        category=RequirementCategory.TIMELINE,
        why_vague="Delivery urgency is expressed without a measurable calendar date or launch constraint.",
        decision_needed="Specific launch deadline or priority milestone dates.",
        suggested_question="What is your exact target launch date, or is there an external event driving the timeline?",
    ),
    VagueRule(
        pattern=r"\bnext\s+month\b",
        term_label="Next month",
        unclear_item_label="Launch date ('next month')",
        category=RequirementCategory.TIMELINE,
        why_vague="Relative timeframe without a fixed calendar date or milestone breakdown.",
        decision_needed="Exact target delivery date and review schedule.",
        suggested_question="Which exact calendar date next month do you need the final release ready?",
    ),
    VagueRule(
        pattern=r"\beasy\s+to\s+use\b",
        term_label="Easy to use",
        unclear_item_label="Ease of use expectations ('easy to use')",
        category=RequirementCategory.DESIGN,
        why_vague="Does not specify target user skill level, onboarding flow, or key UX benchmarks.",
        decision_needed="Primary user persona skill level and priority workflows.",
        suggested_question="Who will use the product most frequently, and what tasks should take the fewest steps?",
    ),
    VagueRule(
        pattern=r"\bhigh[-\s]?quality\b",
        term_label="High quality",
        unclear_item_label="Quality & testing standards ('high quality')",
        category=RequirementCategory.ACCEPTANCE,
        why_vague="Quality standards (code coverage, browser matrix, QA sign-off) are undefined.",
        decision_needed="Acceptance testing standards, device coverage, and quality benchmarks.",
        suggested_question="What specific quality, testing, or browser/device compatibility standards are required for sign-off?",
    ),
    VagueRule(
        pattern=r"\bscalable\b",
        term_label="Scalable",
        unclear_item_label="Scalability target ('scalable')",
        category=RequirementCategory.TECHNICAL,
        why_vague="Expected user volume, concurrent traffic, and growth horizon are not quantified.",
        decision_needed="Expected initial and peak user/traffic volume.",
        suggested_question="What initial and peak user or traffic volumes should the architecture support?",
        concrete_bypass_pattern=r"\d[\d,]*\s*(?:users|concurrent|requests|rpm|rps|students|orders|tenants)",
    ),
    VagueRule(
        pattern=r"\bsecure\b",
        term_label="Secure",
        unclear_item_label="Security standards ('secure')",
        category=RequirementCategory.TECHNICAL,
        why_vague="Security requirements (authentication, compliance, encryption, roles) are not specified.",
        decision_needed="Required authentication methods, data protection, or compliance standards.",
        suggested_question="Are there specific security standards, authentication methods, or compliance requirements (e.g., GDPR, SSO) needed?",
        concrete_bypass_pattern=r"\b(?:oauth2?|sso|soc2|hipaa|gdpr|2fa|mfa|jwt|pci[-\s]?dss|rbac)\b",
    ),
    VagueRule(
        pattern=r"\b(?:responsive|mobile[-\s]?friendly)\b",
        term_label="Mobile-friendly / Responsive",
        unclear_item_label="Mobile compatibility scope",
        category=RequirementCategory.DESIGN,
        why_vague="Mentions mobile compatibility without specifying target devices, breakpoints, or mobile-specific layouts.",
        decision_needed="Target device sizes, browsers, and whether mobile-first interactions are needed.",
        suggested_question="Which mobile devices, tablets, and desktop browsers must be supported and tested?",
        concrete_bypass_pattern=r"\b(?:desktop|tablet|ios|android|breakpoints?|screen\s+sizes|chrome|safari)\b",
    ),
    VagueRule(
        pattern=r"\bclean\b",
        term_label="Clean",
        unclear_item_label="Layout cleanliness ('clean')",
        category=RequirementCategory.DESIGN,
        why_vague="Visual cleanliness is subjective without whitespace, layout, or reference examples.",
        decision_needed="Preferred visual references and layout structure.",
        suggested_question="Could you share an example site or UI whose layout feels clean to you?",
        concrete_bypass_pattern=r"\bclean\s+(?:energy|water|air|tech|technology|room)\b",
    ),
    VagueRule(
        pattern=r"\bseamless\b",
        term_label="Seamless",
        unclear_item_label="Workflow expectation ('seamless')",
        category=RequirementCategory.DESIGN,
        why_vague="'Seamless' does not define concrete integration or transition criteria.",
        decision_needed="Specific user workflows and error-handling expectations.",
        suggested_question="Which specific transitions or integrations need to work without manual steps?",
    ),
    VagueRule(
        pattern=r"\bintuitive\b",
        term_label="Intuitive",
        unclear_item_label="Usability expectation ('intuitive')",
        category=RequirementCategory.DESIGN,
        why_vague="'Intuitive' is subjective without defined user personas or UX benchmarks.",
        decision_needed="Target user workflows and usability expectations.",
        suggested_question="Which core tasks should first-time users complete without guidance?",
    ),
    VagueRule(
        pattern=r"\brobust\b",
        term_label="Robust",
        unclear_item_label="Reliability expectation ('robust')",
        category=RequirementCategory.TECHNICAL,
        why_vague="'Robust' does not specify uptime, error recovery, or fault-tolerance targets.",
        decision_needed="Reliability, error-handling, and uptime requirements.",
        suggested_question="What uptime, retry, or error-recovery requirements should the system meet?",
    ),
    VagueRule(
        pattern=r"\b(?:etc\.?|and\s+more)\b",
        term_label="Open-ended scope ('etc.' / 'and more')",
        unclear_item_label="Open-ended feature boundary ('etc.')",
        category=RequirementCategory.SCOPE,
        why_vague="Open-ended phrasing leaves the boundary of included features undefined.",
        decision_needed="Complete, finite list of features included in the agreed scope.",
        suggested_question="Could you list all remaining items implied by 'etc.' / 'and more' so scope is fixed?",
    ),
]


def infer_vague_category(term_text: str) -> RequirementCategory:
    lower = term_text.lower()
    for rule in VAGUE_RULES:
        if re.search(rule.pattern, lower, flags=re.IGNORECASE):
            return rule.category
    if any(k in lower for k in ("asap", "soon", "quick", "month", "week", "deadline")):
        return RequirementCategory.TIMELINE
    if any(k in lower for k in ("fast", "scalab", "secur", "perform", "reliab")):
        return RequirementCategory.TECHNICAL
    if any(k in lower for k in ("simple", "etc", "more", "basic")):
        return RequirementCategory.SCOPE
    return RequirementCategory.DESIGN


def detect_vague_terms_deterministic(
    original_request: str, existing_terms: List[VagueTerm] | None = None
) -> List[VagueTerm]:
    """
    Context-aware deterministic detector for vague terms in the original request.
    Merges with AI-extracted terms while avoiding duplicate detections.
    """
    merged: List[VagueTerm] = list(existing_terms or [])
    seen_terms = {t.term.lower().strip() for t in merged}

    for rule in VAGUE_RULES:
        match = re.search(rule.pattern, original_request, flags=re.IGNORECASE)
        if not match:
            continue

        # Context check: skip if nearby context already provides concrete numbers/standards
        window_start = max(0, match.start() - 45)
        window_end = min(len(original_request), match.end() + 75)
        context_slice = original_request[window_start:window_end]
        if rule.concrete_bypass_pattern and re.search(
            rule.concrete_bypass_pattern, context_slice, flags=re.IGNORECASE
        ):
            continue

        exact_evidence = original_request[match.start() : match.end()]
        if rule.term_label.lower() in seen_terms or exact_evidence.lower() in seen_terms:
            continue

        seen_terms.add(rule.term_label.lower())
        seen_terms.add(exact_evidence.lower())
        merged.append(
            VagueTerm(
                id=f"VAG-{len(merged) + 1:03d}",
                term=exact_evidence,
                evidence=exact_evidence,
                evidence_verified=True,
                why_vague=rule.why_vague,
                decision_needed=rule.decision_needed,
                suggested_question=rule.suggested_question,
            )
        )

    return [
        term.model_copy(update={"id": f"VAG-{idx:03d}"})
        for idx, term in enumerate(merged, start=1)
    ]
