"""
AI Career OS — Interview Simulation Routes
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import logging

from ai.simulation_service import start_interview_session, evaluate_answer_and_next_question, generate_interview_report

router = APIRouter(prefix="/api/interview", tags=["Interview Simulator"])
logger = logging.getLogger(__name__)


class StartSessionRequest(BaseModel):
    role: str
    skills: Optional[List[str]] = []


class AnswerRequest(BaseModel):
    role: str
    question: str
    answer: str
    question_number: int


class ReportRequest(BaseModel):
    role: str
    transcript: List[dict]


@router.post("/start")
def start_session(request: StartSessionRequest):
    """Start an AI interview simulation session."""
    try:
        result = start_interview_session(request.role, request.skills)
        return {"success": True, **result}
    except Exception as e:
        logger.error(f"Interview start error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/answer")
def submit_answer(request: AnswerRequest):
    """Submit an answer and get evaluation + next question."""
    try:
        result = evaluate_answer_and_next_question(
            request.role, request.question, request.answer, request.question_number
        )
        return {"success": True, **result}
    except Exception as e:
        logger.error(f"Interview answer error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/report")
def get_final_report(request: ReportRequest):
    """Generate final interview evaluation report."""
    try:
        report = generate_interview_report(request.role, request.transcript)
        return {"success": True, "report": report}
    except Exception as e:
        logger.error(f"Interview report error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
