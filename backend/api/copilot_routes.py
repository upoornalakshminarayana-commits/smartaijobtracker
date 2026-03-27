from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
import logging

from database.models import get_db, Application
from ai.ai_router import AIRouter

router = APIRouter(prefix="/api/copilot", tags=["Career Copilot"])
logger = logging.getLogger(__name__)
ai_router = AIRouter()

class CopilotRequest(BaseModel):
    user_id: str
    resume_text: Optional[str] = ""

@router.post("/weekly-strategy")
async def get_weekly_strategy(request: CopilotRequest, db: Session = Depends(get_db)):
    """Generate a personalized weekly career strategy based on application history."""
    try:
        apps = db.query(Application).filter(Application.user_id == request.user_id).all()
        app_history = [
            {"company": a.company, "position": a.position, "status": a.status, "notes": a.notes}
            for a in apps
        ]
        
        result = await ai_router.generate_ai_response(
            "weekly_strategy", 
            {"app_history": app_history, "resume_text": request.resume_text}
        )
        
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
            
        return {"success": True, "strategy": result["data"], "total_applications": len(apps)}
    except Exception as e:
        logger.error(f"Copilot strategy error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/rejection-analysis")
async def get_rejection_analysis(request: CopilotRequest, db: Session = Depends(get_db)):
    """Analyze rejection patterns and return corrective insights."""
    try:
        rejected = db.query(Application).filter(
            Application.user_id == request.user_id,
            Application.status == "Rejected"
        ).all()

        rejected_list = [
            {"company": a.company, "position": a.position, "notes": a.notes}
            for a in rejected
        ]
        
        result = await ai_router.generate_ai_response(
            "rejection_analysis", 
            {"rejected_apps": rejected_list, "resume_text": request.resume_text}
        )
        
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])

        return {"success": True, "analysis": result["data"], "rejection_count": len(rejected)}
    except Exception as e:
        logger.error(f"Rejection analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
