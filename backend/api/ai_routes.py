from fastapi import APIRouter, HTTPException, status
from openai import RateLimitError, AuthenticationError, APIStatusError, APIConnectionError
from schemas.ai_schemas import (
    ResumeAnalysisRequest,
    JobMatchRequest,
    BulletImprovementRequest,
    InterviewQuestionsRequest,
    FollowUpEmailRequest,
    CareerInsightsRequest,
    AIResponse,
)
from ai.ai_router import AIRouter
import logging
from fastapi.responses import StreamingResponse
import json
import asyncio

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai", tags=["AI Tools"])
ai_router_service = AIRouter()

def handle_ai_error(e: Exception, context: str):
    """Map AI exceptions to user-friendly HTTP exceptions."""
    logger.error(f"{context} failed: {str(e)}", exc_info=True)
    
    if isinstance(e, asyncio.TimeoutError):
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=f"AI Service Timeout: The request for {context} took too long."
        )

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail=f"{context} failed: {str(e)}"
    )


@router.post("/resume-analysis", response_model=AIResponse)
async def resume_analysis(request: ResumeAnalysisRequest):
    """Analyze a resume for skills, weaknesses, and improvements using AI."""
    try:
        result = await ai_router_service.generate_ai_response(
            "resume_analysis", 
            {"resume_text": request.resume_text}
        )
        return AIResponse(success=True, analysis=result.get("data", ""))
    except Exception as e:
        handle_ai_error(e, "Resume analysis")


@router.post("/job-match", response_model=AIResponse)
async def job_match(request: JobMatchRequest):
    """Compare resume against a job description and return match analysis."""
    try:
        result = await ai_router_service.generate_ai_response(
            "job_match", 
            {"resume_text": request.resume_text, "job_description": request.job_description}
        )
        return AIResponse(success=True, analysis=result.get("data", ""))
    except Exception as e:
        handle_ai_error(e, "Job matching")


@router.post("/improve-bullet", response_model=AIResponse)
async def improve_bullet(request: BulletImprovementRequest):
    """Transform a weak resume bullet point into a powerful one."""
    try:
        result = await ai_router_service.generate_ai_response(
            "bullet_improvement", 
            {"bullet_point": request.bullet_point}
        )
        return AIResponse(success=True, improved=result.get("data", ""))
    except Exception as e:
        handle_ai_error(e, "Bullet improvement")


@router.post("/interview-questions", response_model=AIResponse)
async def interview_questions(request: InterviewQuestionsRequest):
    """Generate comprehensive interview questions for a role and skill set."""
    try:
        result = await ai_router_service.generate_ai_response(
            "interview_generation", 
            {"role": request.role, "skills": request.skills}
        )
        return AIResponse(success=True, questions=result.get("data", ""))
    except Exception as e:
        handle_ai_error(e, "Interview question generation")


@router.post("/followup-email", response_model=AIResponse)
async def followup_email(request: FollowUpEmailRequest):
    """Generate a professional follow-up email after an interview."""
    try:
        result = await ai_router_service.generate_ai_response(
            "email_generation", 
            {"company_name": request.company_name, "position": request.position, "interview_date": request.interview_date, "notes": request.notes}
        )
        return AIResponse(success=True, email=result.get("data", ""))
    except Exception as e:
        handle_ai_error(e, "Email generation")


@router.post("/career-insights", response_model=AIResponse)
async def career_insights(request: CareerInsightsRequest):
    """Generate AI-powered career insights from application history."""
    try:
        result = await ai_router_service.generate_ai_response(
            "career_insights", 
            {"applications_data": request.applications_data}
        )
        return AIResponse(success=True, insights=result.get("data", ""))
    except Exception as e:
        handle_ai_error(e, "Career insights generation")


@router.get("/stream/{task_type}")
async def stream_ai_analysis(task_type: str, resume_text: str = "", job_description: str = ""):
    """Stream AI responses directly to the frontend using SSE."""
    async def event_generator():
        try:
            context = {"resume_text": resume_text, "job_description": job_description}
            stream_gen = await ai_router_service.generate_ai_response(task_type, context, use_streaming=True)
            
            async for chunk in stream_gen:
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
                await asyncio.sleep(0.01)
            
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as e:
            logger.error(f"Stream error: {str(e)}")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
