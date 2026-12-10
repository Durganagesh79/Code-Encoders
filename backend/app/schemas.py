from __future__ import annotations

from enum import Enum
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


DISCLAIMER_TEXT = (
    "BriefReady generates draft project documentation based on the information provided. "
    "Review and confirm all requirements with the client before beginning development."
)

COMPLETENESS_EXPLANATION = (
    "Completeness indicates how much relevant project information has been specified. "
    "It does not guarantee that all requirements are correct or agreed."
)


class RequirementStatus(str, Enum):
    CONFIRMED = "confirmed"
    UNCLEAR = "unclear"
    MISSING = "missing"


class Priority(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RequirementCategory(str, Enum):
    SCOPE = "scope"
    DESIGN = "design"
    FUNCTIONALITY = "functionality"
    TECHNICAL = "technical"
    CONTENT = "content"
    TIMELINE = "timeline"
    RESPONSIBILITY = "responsibility"
    ACCEPTANCE = "acceptance"
    DELIVERABLE = "deliverable"


class DeliverableStatus(str, Enum):
    CONFIRMED = "confirmed"
    AWAITING_CLARIFICATION = "awaiting_clarification"
    OPTIONAL_SUGGESTION = "optional_suggestion"


class AnalysisMode(str, Enum):
    GEMINI = "gemini"
    DEMO = "demo"


class AnalysisStatus(str, Enum):
    DRAFT = "draft"
    IN_REVIEW = "in_review"
    CLARIFIED = "clarified"


class AnalyzeRequest(BaseModel):
    request_text: str = Field(..., description="Original client project request text")
    project_title: Optional[str] = Field(default=None, max_length=160)
    demo_mode: bool = Field(
        default=False,
        description="Explicitly run deterministic sample analysis when no live API key is used",
    )

    @field_validator("request_text")
    @classmethod
    def validate_request_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Project request cannot be empty or whitespace only.")
        if len(cleaned) < 10:
            raise ValueError(
                "Please provide a bit more detail (at least 10 characters) so requirements can be analyzed."
            )
        if len(cleaned) > 12000:
            raise ValueError(
                "Project request exceeds the maximum allowed length of 12,000 characters."
            )
        return cleaned


class ProjectInfo(BaseModel):
    project_title: str = Field(..., min_length=1)
    project_type: Optional[str] = None
    main_objective: Optional[str] = None
    target_audience: Optional[str] = None


class RequirementItem(BaseModel):
    id: str
    item: str
    category: RequirementCategory
    status: RequirementStatus
    evidence: Optional[str] = None
    evidence_verified: bool = False
    needs_review: bool = False
    explanation: str
    priority: Priority = Priority.MEDIUM
    confidence: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    source_type: Literal["explicit", "recommendation"] = "explicit"


class VagueTerm(BaseModel):
    id: str
    term: str
    evidence: str
    evidence_verified: bool = True
    why_vague: str
    decision_needed: str
    suggested_question: str


class MissingInfoItem(BaseModel):
    id: str
    item: str
    category: RequirementCategory
    why_relevant: str
    priority: Priority


class ClarificationQuestion(BaseModel):
    question_id: str
    question: str
    related_requirement_id: Optional[str] = None
    category: RequirementCategory
    priority: Priority
    reason: str


class DeliverableItem(BaseModel):
    id: str
    task_name: str
    description: str
    related_requirement: Optional[str] = None
    status: DeliverableStatus
    category: RequirementCategory
    completed: bool = False


class ScopeRisk(BaseModel):
    id: str
    title: str
    related_requirement: Optional[str] = None
    explanation: str
    potential_impact: str
    severity: Priority
    suggested_mitigation: str


class CompletenessCategory(BaseModel):
    category: RequirementCategory
    label: str
    score: int = Field(..., ge=0, le=100)
    applicable: bool = True
    confirmed_count: int = 0
    unclear_count: int = 0
    missing_count: int = 0


class CompletenessSummary(BaseModel):
    score: int = Field(..., ge=0, le=100)
    unresolved_high_priority: int = 0
    explanation: str = COMPLETENESS_EXPLANATION
    categories: List[CompletenessCategory]


class BriefSection(BaseModel):
    id: str
    heading: str
    content: str
    items: List[str] = Field(default_factory=list)
    status_tag: Optional[
        Literal["confirmed", "requires_clarification", "to_be_confirmed", "notes"]
    ] = None


class ProjectBrief(BaseModel):
    brief_id: str
    analysis_id: str
    project_title: str
    generated_at: str
    updated_at: str
    disclaimer: str = DISCLAIMER_TEXT
    sections: List[BriefSection]
    original_sections: List[BriefSection]


class AnalysisResult(BaseModel):
    analysis_id: str
    project_title: str
    original_request: str
    analysis_mode: AnalysisMode
    model_used: Optional[str] = None
    project_info: ProjectInfo
    requirements: List[RequirementItem]
    vague_terms: List[VagueTerm]
    missing_information: List[MissingInfoItem]
    clarification_questions: List[ClarificationQuestion]
    deliverables: List[DeliverableItem]
    risks: List[ScopeRisk]
    completeness: CompletenessSummary
    brief: ProjectBrief
    status: AnalysisStatus = AnalysisStatus.DRAFT
    generated_at: str
    disclaimer: str = DISCLAIMER_TEXT


class HistorySummary(BaseModel):
    analysis_id: str
    project_title: str
    created_at: str
    confirmed_count: int
    unclear_count: int
    missing_count: int
    completeness_score: int
    analysis_mode: AnalysisMode
    status: AnalysisStatus


class RenameRequest(BaseModel):
    project_title: str = Field(..., min_length=1, max_length=160)

    @field_validator("project_title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Project title cannot be empty.")
        return cleaned


class GenerateBriefRequest(BaseModel):
    analysis_id: Optional[str] = None
    analysis: Optional[AnalysisResult] = None


class UpdateBriefRequest(BaseModel):
    project_title: str = Field(..., min_length=1, max_length=160)
    sections: List[BriefSection]


class UpdateDeliverablesRequest(BaseModel):
    deliverables: List[DeliverableItem]


class UpdateQuestionsRequest(BaseModel):
    clarification_questions: List[ClarificationQuestion]


class GenerateQuestionsRequest(BaseModel):
    analysis_id: Optional[str] = None
    analysis: Optional[AnalysisResult] = None


class ExportPdfRequest(BaseModel):
    analysis: AnalysisResult


class HealthResponse(BaseModel):
    status: str
    gemini_configured: bool
    gemini_model: str
    database: str

