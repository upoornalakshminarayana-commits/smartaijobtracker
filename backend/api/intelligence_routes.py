from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import logging

from ai.ai_router import AIRouter

router = APIRouter(prefix="/api/intelligence", tags=["Career Intelligence"])
logger = logging.getLogger(__name__)
ai_router = AIRouter()

class RoadmapRequest(BaseModel):
    target_role: str
    current_skills: Optional[str] = ""

class HiddenOpportunityRequest(BaseModel):
    user_skills: str
    target_sector: Optional[str] = ""

class PersonalizeRequest(BaseModel):
    resume_text: str
    job_description: str

class SimulationRequest(BaseModel):
    resume_skills: str
    scenario: str
    target_roles: str

class NetworkingRequest(BaseModel):
    connections: Optional[List[dict]] = []
    target_companies: Optional[List[str]] = []

@router.post("/career-gps")
async def get_career_roadmap(request: RoadmapRequest):
    """Generate a step-by-step career GPS roadmap for the target role."""
    try:
        result = await ai_router.generate_ai_response(
            "career_gps", 
            {"target_role": request.target_role, "current_skills": request.current_skills}
        )
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
        return {"success": True, "roadmap": result["data"], "target_role": request.target_role}
    except Exception as e:
        logger.error(f"Career GPS error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/market-trends")
async def get_market_trends():
    """Get current AI-powered job market intelligence report."""
    try:
        result = await ai_router.generate_ai_response("market_trends")
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
        return {"success": True, "market_report": result["data"]}
    except Exception as e:
        logger.error(f"Market intelligence error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/hidden-opportunities")
async def get_hidden_opportunities(request: HiddenOpportunityRequest):
    """Discover hidden/emerging job opportunities for the user's skill set."""
    try:
        result = await ai_router.generate_ai_response(
            "hidden_opportunities", 
            {"user_skills": request.user_skills, "target_sector": request.target_sector}
        )
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
        return {"success": True, "opportunities": result["data"]}
    except Exception as e:
        logger.error(f"Hidden opportunities error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/personalize-resume")
async def personalize_resume_for_job(request: PersonalizeRequest):
    """Auto-optimize resume for a specific job to maximize ATS score."""
    try:
        result = await ai_router.generate_ai_response(
            "resume_personalizer", 
            {"resume_text": request.resume_text, "job_description": request.job_description}
        )
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
        return {"success": True, "personalized_resume": result["data"]}
    except Exception as e:
        logger.error(f"Resume personalization error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/simulate-career")
async def simulate_career_decision(request: SimulationRequest):
    """Simulate what-if career decisions and project their impact on job matching."""
    try:
        result = await ai_router.generate_ai_response(
            "career_simulation", 
            {"skills": request.resume_skills, "scenario": request.scenario, "target_roles": request.target_roles}
        )
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
        return {"success": True, "simulation": result["data"]}
    except Exception as e:
        logger.error(f"Career simulation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/networking")
async def get_networking_intelligence(request: NetworkingRequest):
    """Generate AI-powered networking strategy and referral recommendations."""
    try:
        result = await ai_router.generate_ai_response(
            "networking_intelligence", 
            {"connections": request.connections, "target_companies": request.target_companies}
        )
        if result["status"] == "error":
            raise HTTPException(status_code=500, detail=result["error"])
        return {"success": True, "networking_strategy": result["data"]}
    except Exception as e:
        logger.error(f"Networking intelligence error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
