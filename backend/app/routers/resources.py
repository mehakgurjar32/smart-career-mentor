from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, LearningResource, SavedResource
from app.schemas.schemas import LearningResourceResponse

router = APIRouter(prefix="/resources", tags=["Learning Resources"])

@router.get("", response_model=List[LearningResourceResponse])
def get_resources(
    skill: Optional[str] = Query(None, description="Filter by skill name"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(LearningResource)
    if skill:
        query = query.filter(LearningResource.skill_name.ilike(f"%{skill.strip()}%"))
    if difficulty and difficulty != "All":
        query = query.filter(LearningResource.difficulty == difficulty)

    resources = query.all()

    # Get user's saved/completed states
    saved_records = {
        sr.resource_id: sr for sr in db.query(SavedResource).filter(SavedResource.user_id == user.id).all()
    }

    result = []
    for r in resources:
        is_saved = r.id in saved_records
        is_completed = saved_records[r.id].is_completed if is_saved else False
        result.append({
            "id": r.id,
            "title": r.title,
            "description": r.description,
            "skill_name": r.skill_name,
            "difficulty": r.difficulty,
            "provider_source": r.provider_source,
            "url": r.url,
            "duration": r.duration,
            "resource_type": r.resource_type,
            "is_saved": is_saved,
            "is_completed": is_completed
        })

    return result

@router.post("/{resource_id}/save")
def toggle_save_resource(resource_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    res = db.query(LearningResource).filter(LearningResource.id == resource_id).first()
    if not res:
        raise HTTPException(status_code=404, detail="Resource not found.")

    saved = db.query(SavedResource).filter(
        SavedResource.user_id == user.id,
        SavedResource.resource_id == resource_id
    ).first()

    if saved:
        db.delete(saved)
        db.commit()
        return {"is_saved": False, "message": "Resource removed from saved collection."}
    else:
        new_saved = SavedResource(user_id=user.id, resource_id=resource_id, is_completed=False)
        db.add(new_saved)
        db.commit()
        return {"is_saved": True, "message": "Resource saved successfully."}

@router.put("/{resource_id}/complete")
def toggle_complete_resource(resource_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    saved = db.query(SavedResource).filter(
        SavedResource.user_id == user.id,
        SavedResource.resource_id == resource_id
    ).first()

    if not saved:
        saved = SavedResource(user_id=user.id, resource_id=resource_id, is_completed=True)
        db.add(saved)
    else:
        saved.is_completed = not saved.is_completed

    db.commit()
    return {"is_completed": saved.is_completed, "message": "Resource status updated."}
