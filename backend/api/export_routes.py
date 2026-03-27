from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import logging
from services.export_service import create_pdf, create_markdown, create_text

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai/export", tags=["Exports"])

class ExportData(BaseModel):
    title: str
    content: str
    format: str

@router.post("/")
async def export_analysis(request: ExportData):
    """Generates PDF, Markdown, or TXT file bytes to stream down."""
    try:
        format_type = request.format.lower()
        title = request.title
        content = request.content
        
        if format_type == "pdf":
            buffer = create_pdf(title, content)
            media_type = "application/pdf"
            filename = f"{title.replace(' ', '_').lower()}.pdf"
            
        elif format_type == "markdown" or format_type == "md":
            buffer = create_markdown(title, content)
            media_type = "text/markdown"
            filename = f"{title.replace(' ', '_').lower()}.md"
            
        elif format_type == "txt" or format_type == "text":
            buffer = create_text(title, content)
            media_type = "text/plain"
            filename = f"{title.replace(' ', '_').lower()}.txt"
            
        else:
            raise HTTPException(status_code=400, detail="Unsupported export format.")

        response = StreamingResponse(buffer, media_type=media_type)
        response.headers["Content-Disposition"] = f"attachment; filename={filename}"
        return response

    except Exception as e:
        logger.error(f"Error handling export: {e}")
        raise HTTPException(status_code=500, detail=str(e))
