from pydantic import BaseModel, HttpUrl
from typing import Optional, List, Dict, Any

class GitHubImportRequest(BaseModel):
    github_url: HttpUrl

class LinkedInImportRequest(BaseModel):
    linkedin_url: Optional[HttpUrl] = None
    linkedin_text: Optional[str] = None

class UserProfileResponse(BaseModel):
    user_id: str
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_data: Optional[Dict[str, Any]] = None
    linkedin_data: Optional[Dict[str, Any]] = None
    skills: Optional[List[str]] = None
    projects: Optional[List[Dict[str, Any]]] = None
    experience: Optional[List[Dict[str, Any]]] = None

    class Config:
        from_attributes = True

class ImportResponse(BaseModel):
    success: bool
    message: str
    profile: Optional[UserProfileResponse] = None
