from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any
from sqlalchemy.orm import Session
import json

from database.models import get_db, UserProfile
from schemas.profile_schemas import GitHubImportRequest, LinkedInImportRequest, ImportResponse, UserProfileResponse
from services.profile_import_service import process_github_import, parse_linkedin_profile
from api.auth import get_current_user_id
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/profile", tags=["Profile Import"])

def get_or_create_profile(db: Session, user_id: str) -> UserProfile:
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.get("/", response_model=UserProfileResponse)
async def get_profile(db: Session = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    """Retrieve the current user profile data."""
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        return UserProfileResponse(user_id=user_id, github_url="", linkedin_url="")
        
    return UserProfileResponse(
        user_id=profile.user_id,
        github_url=profile.github_url,
        linkedin_url=profile.linkedin_url,
        github_data=json.loads(profile.github_data) if profile.github_data else {},
        linkedin_data=json.loads(profile.linkedin_data) if profile.linkedin_data else {},
        skills=json.loads(profile.skills) if profile.skills else [],
        projects=json.loads(profile.projects) if profile.projects else [],
        experience=json.loads(profile.experience) if profile.experience else []
    )


@router.post("/import-github", response_model=ImportResponse)
async def import_github(request: GitHubImportRequest, db: Session = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    """Fetch profile data from a public GitHub URL and store it."""
    try:
        raw_url = str(request.github_url)
        github_data = await process_github_import(raw_url)
        
        # Save to DB
        profile = get_or_create_profile(db, user_id)
        profile.github_url = raw_url
        profile.github_data = json.dumps(github_data)
        
        # We can also attempt to merge languages or projects directly into the main profile tables
        if github_data.get("top_repositories"):
            profile.projects = json.dumps(github_data.get("top_repositories"))
            
        if github_data.get("languages"):
            existing = json.loads(profile.skills) if profile.skills else []
            combined = list(set(existing + github_data.get("languages")))
            profile.skills = json.dumps(combined)
            
        db.commit()
        db.refresh(profile)

        return ImportResponse(
            success=True, 
            message="GitHub profile imported successfully",
            profile=UserProfileResponse(
                user_id=profile.user_id,
                github_url=profile.github_url,
                linkedin_url=profile.linkedin_url,
                github_data=json.loads(profile.github_data) if profile.github_data else {},
                linkedin_data=json.loads(profile.linkedin_data) if profile.linkedin_data else {},
                skills=json.loads(profile.skills) if profile.skills else [],
                projects=json.loads(profile.projects) if profile.projects else [],
                experience=json.loads(profile.experience) if profile.experience else []
            )
        )
        
    except Exception as e:
        logger.error(f"GitHub import failed: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/import-linkedin", response_model=ImportResponse)
async def import_linkedin(request: LinkedInImportRequest, db: Session = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    """Extract experience and skills from LinkedIn profile/resume text using AI."""
    try:
        if not request.linkedin_text:
            raise HTTPException(status_code=400, detail="LinkedIn raw text is required for AI parsing.")
            
        raw_url = str(request.linkedin_url) if request.linkedin_url else ""
        
        # Use AI to rip through the text
        linkedin_data = await parse_linkedin_profile(request.linkedin_text)
        
        profile = get_or_create_profile(db, user_id)
        if raw_url:
            profile.linkedin_url = raw_url
            
        profile.linkedin_data = json.dumps(linkedin_data)
        
        # Merge AI skills and experiences to core tables
        if linkedin_data.get("skills"):
            existing = json.loads(profile.skills) if profile.skills else []
            combined = list(set(existing + linkedin_data.get("skills")))
            profile.skills = json.dumps(combined)
            
        if linkedin_data.get("experience"):
            profile.experience = json.dumps(linkedin_data.get("experience"))
            
        db.commit()
        db.refresh(profile)

        return ImportResponse(
            success=True, 
            message="LinkedIn profile analyzed & imported successfully",
             profile=UserProfileResponse(
                user_id=profile.user_id,
                github_url=profile.github_url,
                linkedin_url=profile.linkedin_url,
                github_data=json.loads(profile.github_data) if profile.github_data else {},
                linkedin_data=json.loads(profile.linkedin_data) if profile.linkedin_data else {},
                skills=json.loads(profile.skills) if profile.skills else [],
                projects=json.loads(profile.projects) if profile.projects else [],
                experience=json.loads(profile.experience) if profile.experience else []
            )
        )
        
    except Exception as e:
        logger.error(f"LinkedIn import failed: {e}")
        raise HTTPException(status_code=400, detail=str(e))
