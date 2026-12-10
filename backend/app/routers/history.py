from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import AnalysisRepository, get_db
from ..schemas import (
    AnalysisResult,
    HistorySummary,
    RenameRequest,
    UpdateDeliverablesRequest,
    UpdateQuestionsRequest,
)

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("", response_model=List[HistorySummary])
def list_history(db: Session = Depends(get_db)) -> List[HistorySummary]:
    repo = AnalysisRepository(db)
    return repo.list_history()


@router.get("/{analysis_id}", response_model=AnalysisResult)
def get_analysis(analysis_id: str, db: Session = Depends(get_db)) -> AnalysisResult:
    repo = AnalysisRepository(db)
    item = repo.get(analysis_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )
    return item


@router.patch("/{analysis_id}", response_model=AnalysisResult)
def rename_analysis(
    analysis_id: str, payload: RenameRequest, db: Session = Depends(get_db)
) -> AnalysisResult:
    repo = AnalysisRepository(db)
    item = repo.rename(analysis_id, payload.project_title)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )
    return item


@router.put("/{analysis_id}/deliverables", response_model=AnalysisResult)
def update_deliverables(
    analysis_id: str,
    payload: UpdateDeliverablesRequest,
    db: Session = Depends(get_db),
) -> AnalysisResult:
    repo = AnalysisRepository(db)
    item = repo.update_deliverables(analysis_id, payload.deliverables)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )
    return item


@router.put("/{analysis_id}/questions", response_model=AnalysisResult)
def update_questions(
    analysis_id: str,
    payload: UpdateQuestionsRequest,
    db: Session = Depends(get_db),
) -> AnalysisResult:
    repo = AnalysisRepository(db)
    item = repo.update_questions(analysis_id, payload.clarification_questions)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )
    return item


@router.delete("/{analysis_id}")
def delete_analysis(analysis_id: str, db: Session = Depends(get_db)) -> dict:
    repo = AnalysisRepository(db)
    deleted = repo.delete(analysis_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )
    return {"deleted": True, "analysis_id": analysis_id}

