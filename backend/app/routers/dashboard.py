import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, UserProfile, Resume, UserSkill, JobRole, Progress, Roadmap
from app.services.recommendation_engine import compute_career_alignment

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/overview")
def get_dashboard_overview(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    resume = db.query(Resume).filter(Resume.user_id == user.id).order_by(Resume.created_at.desc()).first()
    user_skills = [s.skill_name for s in user.skills]

    # Get all roles to compute top recommendations and alignment score
    roles = db.query(JobRole).all()
    recommendations = []
    for r in roles:
        align = compute_career_alignment(user_skills, r)
        recommendations.append(align)

    recommendations.sort(key=lambda x: x["alignment_score"], reverse=True)
    top_rec = recommendations[0] if recommendations else None

    # Get active roadmap and progress
    active_roadmap = db.query(Roadmap).filter(Roadmap.user_id == user.id).first()
    roadmap_progress = None
    if active_roadmap:
        prog = db.query(Progress).filter(Progress.roadmap_id == active_roadmap.id).first()
        if prog:
            roadmap_progress = {
                "roadmap_id": active_roadmap.id,
                "target_role": active_roadmap.target_role,
                "total_tasks": prog.total_tasks,
                "completed_tasks": prog.completed_tasks,
                "completion_percentage": prog.completion_percentage,
                "last_active_at": prog.last_active_at
            }

    # Recent activity logs synthesized from user history
    activities = []
    if resume:
        activities.append({
            "type": "resume",
            "title": f"Analyzed resume '{resume.filename}'",
            "time": resume.created_at
        })
    if user_skills:
        activities.append({
            "type": "skill",
            "title": f"Confirmed {len(user_skills)} skills on profile",
            "time": user.skills[-1].created_at if user.skills else user.updated_at
        })
    if active_roadmap:
        activities.append({
            "type": "roadmap",
            "title": f"Active roadmap: {active_roadmap.target_role}",
            "time": active_roadmap.updated_at
        })

    return {
        "user_name": user.full_name,
        "email": user.email,
        "profile_completion": profile.profile_completion if profile else 20,
        "has_resume": bool(resume),
        "latest_resume_name": resume.filename if resume else None,
        "total_skills": len(user_skills),
        "skills": user_skills,
        "top_career_match": {
            "title": top_rec["role_title"] if top_rec else "Data Scientist",
            "slug": top_rec["role_slug"] if top_rec else "data-scientist",
            "alignment_score": top_rec["alignment_score"] if top_rec else 0.0,
            "matched_skills": top_rec["matched_skills"] if top_rec else [],
            "missing_skills": top_rec["missing_skills"] if top_rec else []
        } if top_rec else None,
        "recommended_roles": recommendations[:4],
        "roadmap_progress": roadmap_progress,
        "recent_activity": activities
    }
