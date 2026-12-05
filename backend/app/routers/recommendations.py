import json
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, JobRole, CareerRecommendation, UserSkill
from app.schemas.schemas import CareerRecommendationResponse
from app.services.recommendation_engine import compute_career_alignment

router = APIRouter(prefix="/recommendations", tags=["Career Recommendations"])

@router.get("", response_model=List[CareerRecommendationResponse])
def get_recommendations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user_skills = [s.skill_name for s in user.skills]
    roles = db.query(JobRole).all()

    recommendations = []
    for role in roles:
        alignment = compute_career_alignment(user_skills, role)

        # Upsert into CareerRecommendation in database
        rec_record = db.query(CareerRecommendation).filter(
            CareerRecommendation.user_id == user.id,
            CareerRecommendation.role_id == role.id
        ).first()

        if not rec_record:
            rec_record = CareerRecommendation(
                user_id=user.id,
                role_id=role.id,
                alignment_score=alignment["alignment_score"],
                matched_skills=json.dumps(alignment["matched_skills"]),
                missing_skills=json.dumps(alignment["missing_skills"]),
                score_explanation=alignment["score_explanation"]
            )
            db.add(rec_record)
        else:
            rec_record.alignment_score = alignment["alignment_score"]
            rec_record.matched_skills = json.dumps(alignment["matched_skills"])
            rec_record.missing_skills = json.dumps(alignment["missing_skills"])
            rec_record.score_explanation = alignment["score_explanation"]

        recommendations.append(alignment)

    db.commit()

    # Sort descending by alignment score
    recommendations.sort(key=lambda x: x["alignment_score"], reverse=True)
    return recommendations
