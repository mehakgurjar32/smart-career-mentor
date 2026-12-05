import os
import shutil
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.models import User, UserProfile, UserPreference, UserSkill, Skill
from app.schemas.schemas import (
    ProfileUpdate, ProfileResponse, PreferenceUpdate, PreferenceResponse,
    SkillAdd, SkillRemove, UserSkillResponse
)

router = APIRouter(prefix="/profile", tags=["User Profile"])

def calculate_completion_percentage(profile: UserProfile, user_skills_count: int) -> int:
    """Calculates profile completion percentage based on filled fields."""
    fields = [
        bool(profile.avatar_url),
        bool(profile.education),
        bool(profile.qualifications),
        bool(profile.career_interests),
        bool(profile.preferred_fields),
        bool(profile.career_goals),
        bool(profile.experience_level),
        bool(profile.about),
        user_skills_count >= 3,
        user_skills_count >= 5,
    ]
    completed = sum(1 for f in fields if f)
    # Base completion for created account is 15%
    pct = int(15 + (completed / len(fields)) * 85)
    return min(100, pct)

@router.get("", response_model=ProfileResponse)
def get_user_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if not profile:
        profile = UserProfile(user_id=user.id, username=user.email.split("@")[0] + f"_{user.id}")
        db.add(profile)
        db.commit()
        db.refresh(profile)

    skills = [s.skill_name for s in user.skills]
    completion = calculate_completion_percentage(profile, len(skills))
    if profile.profile_completion != completion:
        profile.profile_completion = completion
        db.commit()

    return {
        "id": profile.id,
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "username": profile.username,
        "avatar_url": profile.avatar_url,
        "education": profile.education,
        "qualifications": profile.qualifications,
        "career_interests": profile.career_interests,
        "preferred_fields": profile.preferred_fields,
        "career_goals": profile.career_goals,
        "experience_level": profile.experience_level,
        "about": profile.about,
        "profile_completion": profile.profile_completion,
        "current_skills": skills,
        "updated_at": profile.updated_at
    }

@router.put("", response_model=ProfileResponse)
def update_user_profile(payload: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.add(profile)

    # Check username uniqueness if changed
    if payload.username and payload.username != profile.username:
        existing = db.query(UserProfile).filter(UserProfile.username == payload.username, UserProfile.user_id != user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username is already taken.")
        profile.username = payload.username

    for field, val in payload.model_dump(exclude_unset=True).items():
        if field != "username":
            setattr(profile, field, val)

    skills = [s.skill_name for s in user.skills]
    profile.profile_completion = calculate_completion_percentage(profile, len(skills))
    db.commit()
    db.refresh(profile)

    return {
        "id": profile.id,
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "username": profile.username,
        "avatar_url": profile.avatar_url,
        "education": profile.education,
        "qualifications": profile.qualifications,
        "career_interests": profile.career_interests,
        "preferred_fields": profile.preferred_fields,
        "career_goals": profile.career_goals,
        "experience_level": profile.experience_level,
        "about": profile.about,
        "profile_completion": profile.profile_completion,
        "current_skills": skills,
        "updated_at": profile.updated_at
    }

@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate extension
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".svg"]:
        raise HTTPException(status_code=400, detail="Invalid image format. Allowed: JPG, PNG, WEBP, SVG.")

    filename = f"avatar_{user.id}_{uuid.uuid4().hex[:8]}{ext}"
    target_path = os.path.join(settings.UPLOAD_DIR, "avatars", filename)

    with open(target_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    avatar_url = f"/uploads/avatars/{filename}"
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if profile:
        profile.avatar_url = avatar_url
        skills = [s.skill_name for s in user.skills]
        profile.profile_completion = calculate_completion_percentage(profile, len(skills))
        db.commit()

    return {"avatar_url": avatar_url, "message": "Profile picture updated successfully."}

@router.get("/skills", response_model=List[UserSkillResponse])
def get_user_skills(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    skills = db.query(UserSkill).filter(UserSkill.user_id == user.id).all()
    return skills

@router.post("/skills", response_model=UserSkillResponse)
def add_user_skill(payload: SkillAdd, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cleaned_name = payload.skill_name.strip()
    if not cleaned_name:
        raise HTTPException(status_code=400, detail="Skill name cannot be empty.")

    existing = db.query(UserSkill).filter(
        UserSkill.user_id == user.id,
        UserSkill.skill_name.ilike(cleaned_name)
    ).first()

    if existing:
        existing.proficiency = payload.proficiency or "Intermediate"
        db.commit()
        db.refresh(existing)
        return existing

    # Find or create in Skill catalog
    skill_catalog = db.query(Skill).filter(Skill.name.ilike(cleaned_name)).first()
    skill_id = skill_catalog.id if skill_catalog else None

    user_skill = UserSkill(
        user_id=user.id,
        skill_id=skill_id,
        skill_name=cleaned_name,
        proficiency=payload.proficiency or "Intermediate",
        verified_source="manual"
    )
    db.add(user_skill)
    db.commit()
    db.refresh(user_skill)

    # Update profile completion
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if profile:
        skills_count = db.query(UserSkill).filter(UserSkill.user_id == user.id).count()
        profile.profile_completion = calculate_completion_percentage(profile, skills_count)
        db.commit()

    return user_skill

@router.delete("/skills/{skill_name}")
def remove_user_skill(skill_name: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(UserSkill).filter(
        UserSkill.user_id == user.id,
        UserSkill.skill_name.ilike(skill_name.strip())
    ).first()
    if not existing:
        raise HTTPException(status_code=404, detail="Skill not found on user profile.")

    db.delete(existing)
    db.commit()

    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if profile:
        skills_count = db.query(UserSkill).filter(UserSkill.user_id == user.id).count()
        profile.profile_completion = calculate_completion_percentage(profile, skills_count)
        db.commit()

    return {"message": f"Skill '{skill_name}' removed from profile."}

@router.get("/preferences", response_model=PreferenceResponse)
def get_user_preferences(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pref = db.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    if not pref:
        pref = UserPreference(user_id=user.id, theme="system")
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return {
        "theme": pref.theme,
        "email_notifications": pref.email_notifications,
        "privacy_level": pref.privacy_level
    }

@router.put("/preferences", response_model=PreferenceResponse)
def update_user_preferences(payload: PreferenceUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pref = db.query(UserPreference).filter(UserPreference.user_id == user.id).first()
    if not pref:
        pref = UserPreference(user_id=user.id)
        db.add(pref)

    if payload.theme is not None:
        pref.theme = payload.theme
    if payload.email_notifications is not None:
        pref.email_notifications = payload.email_notifications
    if payload.privacy_level is not None:
        pref.privacy_level = payload.privacy_level

    db.commit()
    db.refresh(pref)
    return {
        "theme": pref.theme,
        "email_notifications": pref.email_notifications,
        "privacy_level": pref.privacy_level
    }

@router.delete("/account")
def delete_account(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Permanently deletes the user account and cascades all associated data."""
    db.delete(user)
    db.commit()
    return {"message": "Account and all associated profile data have been permanently deleted."}
