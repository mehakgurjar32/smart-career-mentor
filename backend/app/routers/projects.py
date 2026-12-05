import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Project, SavedProject
from app.schemas.schemas import ProjectResponse

router = APIRouter(prefix="/projects", tags=["Project Recommendations"])

@router.get("", response_model=List[ProjectResponse])
def get_projects(
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Project)
    if difficulty and difficulty != "All":
        query = query.filter(Project.difficulty == difficulty)

    projects = query.all()
    saved_records = {
        sp.project_id: sp for sp in db.query(SavedProject).filter(SavedProject.user_id == user.id).all()
    }

    result = []
    for p in projects:
        is_saved = p.id in saved_records
        status = saved_records[p.id].status if is_saved else None
        result.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "required_skills": json.loads(p.required_skills) if p.required_skills else [],
            "tools": json.loads(p.tools) if p.tools else [],
            "difficulty": p.difficulty,
            "learning_outcome": p.learning_outcome,
            "role_category": p.role_category,
            "is_saved": is_saved,
            "status": status
        })

    return result

@router.post("/{project_id}/save")
def toggle_save_project(project_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found.")

    saved = db.query(SavedProject).filter(
        SavedProject.user_id == user.id,
        SavedProject.project_id == project_id
    ).first()

    if saved:
        db.delete(saved)
        db.commit()
        return {"is_saved": False, "message": "Project removed from your portfolio planner."}
    else:
        new_saved = SavedProject(user_id=user.id, project_id=project_id, status="planned")
        db.add(new_saved)
        db.commit()
        return {"is_saved": True, "status": "planned", "message": "Project saved to your portfolio planner."}
