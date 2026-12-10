from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import AnalysisRepository, get_db
from ..schemas import ClarificationQuestion, GenerateQuestionsRequest
from ..services.question_generator import generate_clarification_questions

router = APIRouter(prefix="/api/questions", tags=["Questions"])


@router.post("/generate", response_model=List[ClarificationQuestion])
def generate_questions(
    payload: GenerateQuestionsRequest,
    db: Session = Depends(get_db),
) -> List[ClarificationQuestion]:
    repo = AnalysisRepository(db)
    analysis = payload.analysis
    if not analysis and payload.analysis_id:
        analysis = repo.get(payload.analysis_id)
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NOT_FOUND", "message": "Analysis not found."},
        )
    questions = generate_clarification_questions(
        requirements=analysis.requirements,
        vague_terms=analysis.vague_terms,
        missing_info=analysis.missing_information,
    )
    analysis.clarification_questions = questions
    repo.save(analysis)
    return questions

