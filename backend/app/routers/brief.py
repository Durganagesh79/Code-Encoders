from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import AnalysisRepository, get_db
from ..schemas import GenerateBriefRequest, ProjectBrief, UpdateBriefRequest
from ..services.brief_generator import build_project_brief

router = APIRouter(prefix="/api/brief", tags=["Brief"])


@router.post("/generate", response_model=ProjectBrief)
def generate_brief(
    payload: GenerateBriefRequest, db: Session = Depends(get_db)
) -> ProjectBrief:
    repo = AnalysisRepository(db)
    analysis = payload.analysis
    if not analysis and payload.analysis_id:
        analysis = repo.get(payload.analysis_id)
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )

    brief = build_project_brief(
        analysis_id=analysis.analysis_id,
        project_info=analysis.project_info,
        requirements=analysis.requirements,
        vague_terms=analysis.vague_terms,
        missing_info=analysis.missing_information,
        questions=analysis.clarification_questions,
        deliverables=analysis.deliverables,
    )
    analysis.brief = brief
    repo.save(analysis)
    return brief


@router.put("/{brief_id}", response_model=ProjectBrief)
def update_brief(
    brief_id: str,
    payload: UpdateBriefRequest,
    db: Session = Depends(get_db),
) -> ProjectBrief:
    repo = AnalysisRepository(db)
    updated = repo.update_brief(
        brief_id=brief_id,
        project_title=payload.project_title,
        sections=payload.sections,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Brief not found."},
        )
    return updated

