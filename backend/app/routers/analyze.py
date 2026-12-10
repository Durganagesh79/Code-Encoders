from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import AnalysisRepository, get_db
from ..middleware.rate_limit import SlidingWindowRateLimiter
from ..schemas import AnalysisResult, AnalyzeRequest
from ..services.ai_engine import AIServiceError, run_project_analysis

router = APIRouter(prefix="/api", tags=["Analysis"])
_settings = get_settings()
rate_limiter = SlidingWindowRateLimiter(_settings.rate_limit_per_minute)


@router.post("/analyze", response_model=AnalysisResult)
def analyze_request(
    payload: AnalyzeRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AnalysisResult:
    rate_limiter.check(request)
    try:
        result = run_project_analysis(
            request_text=payload.request_text,
            project_title=payload.project_title,
            demo_mode=payload.demo_mode,
            settings=get_settings(),
        )
    except AIServiceError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={"code": exc.code, "message": exc.message},
        ) from exc

    repo = AnalysisRepository(db)
    return repo.save(result)

