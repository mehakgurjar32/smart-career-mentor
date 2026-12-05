import os
import shutil
import uuid
import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.models import User, Resume, UserSkill, UserProfile, Skill
from app.schemas.schemas import ResumeParseResponse, ResumeConfirmSkills
from app.services.resume_parser import parse_resume_document

router = APIRouter(prefix="/resume", tags=["Resume Analyzer"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc"}

@router.post("/upload", response_model=ResumeParseResponse)
async def upload_and_parse_resume(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Please upload a PDF or DOCX file."
        )

    # Save to disk securely
    unique_filename = f"resume_{user.id}_{uuid.uuid4().hex[:8]}{ext}"
    target_path = os.path.join(settings.UPLOAD_DIR, "resumes", unique_filename)

    with open(target_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(target_path)

    try:
        parsed_data = parse_resume_document(target_path)
    except Exception as e:
        if os.path.exists(target_path):
            os.remove(target_path)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Unable to extract text from document: {str(e)}"
        )

    # Save Resume record to database
    resume_record = Resume(
        user_id=user.id,
        filename=file.filename,
        file_path=f"/uploads/resumes/{unique_filename}",
        file_size=file_size,
        extracted_text=parsed_data["raw_text"],
        parsed_skills=json.dumps(parsed_data["skills"]),
        parsed_education=json.dumps(parsed_data["education"]),
        parsed_experience=json.dumps(parsed_data["experience"])
    )
    db.add(resume_record)

    # If user profile education is empty and resume has education, update it
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if profile and not profile.education and parsed_data["education"]:
        profile.education = parsed_data["education"][0]

    db.commit()
    db.refresh(resume_record)

    return {
        "id": resume_record.id,
        "filename": resume_record.filename,
        "extracted_skills": parsed_data["skills"],
        "extracted_education": parsed_data["education"],
        "extracted_experience": parsed_data["experience"],
        "text_preview": parsed_data["text_preview"]
    }

@router.post("/confirm-skills")
def confirm_extracted_skills(
    payload: ResumeConfirmSkills,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Saves user-confirmed skills from the resume parser into UserSkills in the database.
    Users can add/remove skills before this call.
    """
    added_count = 0
    for s_name in payload.confirmed_skills:
        clean_name = s_name.strip()
        if not clean_name:
            continue
        existing = db.query(UserSkill).filter(
            UserSkill.user_id == user.id,
            UserSkill.skill_name.ilike(clean_name)
        ).first()

        if not existing:
            # Look up catalog ID if available
            catalog_skill = db.query(Skill).filter(Skill.name.ilike(clean_name)).first()
            skill_id = catalog_skill.id if catalog_skill else None

            user_skill = UserSkill(
                user_id=user.id,
                skill_id=skill_id,
                skill_name=clean_name,
                proficiency="Intermediate",
                verified_source="resume"
            )
            db.add(user_skill)
            added_count += 1

    # Update profile completion
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    if profile:
        skills_count = db.query(UserSkill).filter(UserSkill.user_id == user.id).count() + added_count
        # Simple recalculation
        fields = [
            bool(profile.avatar_url),
            bool(profile.education),
            bool(profile.qualifications),
            bool(profile.career_interests),
            bool(profile.preferred_fields),
            bool(profile.career_goals),
            bool(profile.experience_level),
            bool(profile.about),
            skills_count >= 3,
            skills_count >= 5,
        ]
        completed = sum(1 for f in fields if f)
        profile.profile_completion = min(100, int(15 + (completed / len(fields)) * 85))

    db.commit()

    current_skills = [s.skill_name for s in user.skills]
    return {
        "message": f"Successfully confirmed {len(payload.confirmed_skills)} skills.",
        "skills": current_skills
    }

@router.get("/latest")
def get_latest_resume(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.user_id == user.id).order_by(Resume.created_at.desc()).first()
    if not resume:
        return {"has_resume": False}

    return {
        "has_resume": True,
        "id": resume.id,
        "filename": resume.filename,
        "file_size": resume.file_size,
        "created_at": resume.created_at,
        "parsed_skills": json.loads(resume.parsed_skills) if resume.parsed_skills else [],
        "parsed_education": json.loads(resume.parsed_education) if resume.parsed_education else [],
        "parsed_experience": json.loads(resume.parsed_experience) if resume.parsed_experience else []
    }
