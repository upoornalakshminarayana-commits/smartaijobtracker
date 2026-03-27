from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date


class ResumeAnalysisRequest(BaseModel):
    resume_text: str = Field(..., min_length=50, description="Resume text content")


class JobMatchRequest(BaseModel):
    resume_text: str = Field(..., min_length=50)
    job_description: str = Field(..., min_length=30)


class BulletImprovementRequest(BaseModel):
    bullet_point: str = Field(..., min_length=5, max_length=500)


class InterviewQuestionsRequest(BaseModel):
    role: str = Field(..., min_length=2, max_length=100)
    skills: List[str] = Field(default_factory=list)


class FollowUpEmailRequest(BaseModel):
    company_name: str = Field(..., min_length=1)
    position: str = Field(..., min_length=1)
    interview_date: str = Field(default="")
    notes: str = Field(default="")


class CareerInsightsRequest(BaseModel):
    applications_data: List[dict] = Field(..., min_length=1)


class AIResponse(BaseModel):
    success: bool = True
    analysis: Optional[str] = None
    result: Optional[str] = None
    questions: Optional[str] = None
    improved: Optional[str] = None
    email: Optional[str] = None
    insights: Optional[str] = None
    error: Optional[str] = None
