from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, JobRole
from app.schemas.schemas import SkillGapResponse
from app.services.recommendation_engine import get_skill_gap_breakdown

router = APIRouter(prefix="/skill-gap", tags=["Skill Gap Analysis"])

@router.get("", response_model=SkillGapResponse)
def get_skill_gap_analysis(
    role_slug: Optional[str] = Query(None, description="Slug of target career role. If omitted, uses default/top role"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if role_slug:
        role = db.query(JobRole).filter(JobRole.slug == role_slug).first()
        if not role:
            raise HTTPException(status_code=404, detail=f"Career role '{role_slug}' not found.")
    else:
        # Default to first role, or user's top interest
        role = db.query(JobRole).first()
        if not role:
            raise HTTPException(status_code=404, detail="No career roles available.")

    user_skills = [s.skill_name for s in user.skills]
    breakdown = get_skill_gap_breakdown(db, user_skills, role)
    return breakdown
