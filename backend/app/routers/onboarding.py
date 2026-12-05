from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, UserProfile, UserSkill, Skill
from app.routers.profile import calculate_completion_percentage

router = APIRouter(prefix="/onboarding", tags=["Onboarding"])

class OnboardingSubmit(BaseModel):
    education: Optional[str] = None
    qualifications: Optional[str] = None
    skills: List[str] = []
    career_interests: Optional[str] = None
    preferred_fields: Optional[str] = None
    career_goals: Optional[str] = None
    experience_level: Optional[str] = "Entry Level"

@router.post("/complete")
def complete_onboarding(
    payload: OnboardingSubmit,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.add(profile)

    if payload.education:
        profile.education = payload.education
    if payload.qualifications:
        profile.qualifications = payload.qualifications
    if payload.career_interests:
        profile.career_interests = payload.career_interests
    if payload.preferred_fields:
        profile.preferred_fields = payload.preferred_fields
    if payload.career_goals:
        profile.career_goals = payload.career_goals
    if payload.experience_level:
        profile.experience_level = payload.experience_level

    # Add submitted skills
    for s_name in payload.skills:
        clean_name = s_name.strip()
        if clean_name:
            existing = db.query(UserSkill).filter(
                UserSkill.user_id == user.id,
                UserSkill.skill_name.ilike(clean_name)
            ).first()
            if not existing:
                catalog = db.query(Skill).filter(Skill.name.ilike(clean_name)).first()
                new_skill = UserSkill(
                    user_id=user.id,
                    skill_id=catalog.id if catalog else None,
                    skill_name=clean_name,
                    proficiency="Intermediate",
                    verified_source="onboarding"
                )
                db.add(new_skill)

    db.flush()
    skills_count = db.query(UserSkill).filter(UserSkill.user_id == user.id).count()
    profile.profile_completion = calculate_completion_percentage(profile, skills_count)
    db.commit()

    return {
        "message": "Onboarding completed successfully.",
        "profile_completion": profile.profile_completion
    }
