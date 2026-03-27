from fastapi import APIRouter, File, UploadFile, HTTPException
import logging
from services.file_parser import extract_text_from_file

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai", tags=["File Uploads"])

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

@router.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """Uploads a resume file (PDF, DOCX, TXT) and extracts raw text."""
    try:
        # Check extensions
        ext = file.filename.split(".")[-1].lower()
        if ext not in ["pdf", "docx", "txt"]:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF, DOCX, or TXT.")

        # Read file
        content = await file.read()
        
        # Check size limit
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="File too large. Maximum size is 5MB.")

        extracted_text = extract_text_from_file(file.filename, content)
        
        if not extracted_text:
             raise HTTPException(status_code=400, detail="Could not extract text from the file. Please ensure it is not empty or image-based.")
             
        return {"success": True, "text": extracted_text}
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error handling upload: {e}")
        raise HTTPException(status_code=500, detail=str(e))
