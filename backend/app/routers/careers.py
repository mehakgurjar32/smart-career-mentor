import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import JobRole
from app.schemas.schemas import JobRoleResponse

router = APIRouter(prefix="/careers", tags=["Career Explorer"])

def format_role_response(role: JobRole) -> dict:
    return {
        "id": role.id,
        "slug": role.slug,
        "title": role.title,
        "category": role.category,
        "description": role.description,
        "responsibilities": json.loads(role.responsibilities) if role.responsibilities else [],
        "required_skills": json.loads(role.required_skills) if role.required_skills else [],
        "preferred_skills": json.loads(role.preferred_skills) if role.preferred_skills else [],
        "tools": json.loads(role.tools) if role.tools else [],
        "technologies": json.loads(role.technologies) if role.technologies else [],
        "learning_requirements": json.loads(role.learning_requirements) if role.learning_requirements else [],
        "related_paths": json.loads(role.related_paths) if role.related_paths else [],
        "average_salary_range": role.average_salary_range
    }

@router.get("", response_model=List[JobRoleResponse])
def get_all_careers(
    search: Optional[str] = Query(None, description="Search term for career title or skill"),
    category: Optional[str] = Query(None, description="Filter by category"),
    db: Session = Depends(get_db)
):
    query = db.query(JobRole)
    if category and category != "All":
        query = query.filter(JobRole.category == category)
    
    roles = query.all()
    results = []
    search_lower = search.lower().strip() if search else None

    for r in roles:
        role_dict = format_role_response(r)
        if search_lower:
            title_match = search_lower in r.title.lower()
            desc_match = search_lower in r.description.lower()
            skill_match = any(search_lower in s.lower() for s in role_dict["required_skills"] + role_dict["preferred_skills"])
            if not (title_match or desc_match or skill_match):
                continue
        results.append(role_dict)

    return results

@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(JobRole.category).distinct().all()
    return ["All"] + [c[0] for c in categories if c[0]]

@router.get("/{slug}", response_model=JobRoleResponse)
def get_career_by_slug(slug: str, db: Session = Depends(get_db)):
    role = db.query(JobRole).filter(JobRole.slug == slug).first()
    if not role:
        raise HTTPException(status_code=404, detail=f"Career role '{slug}' not found.")
    return format_role_response(role)

@router.get("/compare/multiple")
def compare_careers(slugs: str = Query(..., description="Comma-separated career slugs to compare"), db: Session = Depends(get_db)):
    slug_list = [s.strip() for s in slugs.split(",") if s.strip()]
    if len(slug_list) < 2:
        raise HTTPException(status_code=400, detail="Please select at least 2 careers to compare.")

    roles = db.query(JobRole).filter(JobRole.slug.in_(slug_list)).all()
    return [format_role_response(r) for r in roles]
