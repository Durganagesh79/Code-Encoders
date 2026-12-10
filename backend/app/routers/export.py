import re
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import Response

from ..schemas import ExportPdfRequest
from ..services.pdf_exporter import generate_brief_pdf

router = APIRouter(prefix="/api/export", tags=["Export"])


@router.post("/pdf")
def export_pdf(payload: ExportPdfRequest) -> Response:
    try:
        pdf_bytes = generate_brief_pdf(payload.analysis)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"code": "PDF_GENERATION_FAILED", "message": "Unable to generate PDF document."},
        ) from exc

    safe_name = re.sub(r"[^a-zA-Z0-9_-]+", "-", payload.analysis.project_title).strip("-") or "brief"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="BriefReady-{safe_name[:40]}.pdf"'
        },
    )

