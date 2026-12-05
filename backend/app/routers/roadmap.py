import json
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Roadmap, RoadmapTask, Progress, JobRole, LearningResource
from app.schemas.schemas import RoadmapResponse, RoadmapTaskResponse, RoadmapTaskToggle, CustomTaskCreate

router = APIRouter(prefix="/roadmap", tags=["Personalized Roadmap"])

def generate_default_roadmap_tasks(role: JobRole, db: Session) -> List[dict]:
    """Generates a structured 3-stage curriculum tailored to the specific role."""
    req_skills = json.loads(role.required_skills) if role.required_skills else []
    pref_skills = json.loads(role.preferred_skills) if role.preferred_skills else []

    tasks = []
    order = 1

    # Stage 1: Beginner (Foundations, core syntax, database fundamentals)
    s1_skills = req_skills[:2] if len(req_skills) >= 2 else req_skills
    for s in s1_skills:
        res = db.query(LearningResource).filter(LearningResource.skill_name.ilike(s)).first()
        tasks.append({
            "stage": "Beginner",
            "title": f"Master Core Fundamentals of {s}",
            "description": f"Understand foundational syntax, data structures, and core principles in {s}.",
            "skill_name": s,
            "resource_url": res.url if res else "https://docs.python.org/3/tutorial/",
            "order_index": order
        })
        order += 1
    tasks.append({
        "stage": "Beginner",
        "title": "Version Control & Clean Git Workflows",
        "description": "Initialize Git repositories, create feature branches, write conventional commits, and manage pull requests.",
        "skill_name": "Git",
        "resource_url": "https://git-scm.com/book/en/v2",
        "order_index": order
    })
    order += 1

    # Stage 2: Intermediate (Applied tools, frameworks, and domain-specific modeling)
    s2_skills = req_skills[2:5] if len(req_skills) >= 5 else req_skills[2:]
    for s in s2_skills:
        res = db.query(LearningResource).filter(LearningResource.skill_name.ilike(s)).first()
        tasks.append({
            "stage": "Intermediate",
            "title": f"Build Real-World Solutions with {s}",
            "description": f"Apply {s} to production-style problem solving, optimizations, and workflows.",
            "skill_name": s,
            "resource_url": res.url if res else None,
            "order_index": order
        })
        order += 1
    tasks.append({
        "stage": "Intermediate",
        "title": f"Mid-Level Project: {role.title} Portfolio Prototype",
        "description": f"Complete a functional end-to-end prototype implementing {', '.join(s2_skills)}.",
        "skill_name": "Portfolio Project",
        "resource_url": None,
        "order_index": order
    })
    order += 1

    # Stage 3: Advanced (Specialized preferred skills, architecture, optimization)
    s3_skills = pref_skills[:3] if len(pref_skills) >= 3 else pref_skills
    for s in s3_skills:
        res = db.query(LearningResource).filter(LearningResource.skill_name.ilike(s)).first()
        tasks.append({
            "stage": "Advanced",
            "title": f"Advanced Architecture & Productionization in {s}",
            "description": f"Learn distributed scale, deployment guardrails, and enterprise practices with {s}.",
            "skill_name": s,
            "resource_url": res.url if res else None,
            "order_index": order
        })
        order += 1
    tasks.append({
        "stage": "Advanced",
        "title": f"Capstone: Enterprise-Grade {role.title} Submission",
        "description": "Deploy a complete documented system with automated CI/CD, documentation, and performance benchmarks.",
        "skill_name": "Capstone Project",
        "resource_url": None,
        "order_index": order
    })

    return tasks

def format_roadmap_response(roadmap: Roadmap) -> dict:
    tasks = roadmap.tasks
    total = len(tasks)
    completed = sum(1 for t in tasks if t.is_completed)
    pct = round((completed / total * 100), 1) if total > 0 else 0.0

    tasks_by_stage = {
        "Beginner": [],
        "Intermediate": [],
        "Advanced": []
    }
    for t in tasks:
        t_dict = {
            "id": t.id,
            "stage": t.stage,
            "title": t.title,
            "description": t.description,
            "skill_name": t.skill_name,
            "resource_url": t.resource_url,
            "is_completed": t.is_completed,
            "order_index": t.order_index
        }
        if t.stage in tasks_by_stage:
            tasks_by_stage[t.stage].append(t_dict)
        else:
            tasks_by_stage.setdefault(t.stage, []).append(t_dict)

    return {
        "id": roadmap.id,
        "target_role": roadmap.target_role,
        "title": roadmap.title,
        "completion_percentage": pct,
        "total_tasks": total,
        "completed_tasks": completed,
        "tasks_by_stage": tasks_by_stage,
        "updated_at": roadmap.updated_at
    }

@router.get("", response_model=RoadmapResponse)
def get_or_create_roadmap(
    role_slug: Optional[str] = Query(None, description="Slug of career role to load or create roadmap for"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Roadmap).filter(Roadmap.user_id == user.id)
    if role_slug:
        role = db.query(JobRole).filter(JobRole.slug == role_slug).first()
        if role:
            query = query.filter(Roadmap.target_role == role.title)
    
    roadmap = query.first()

    if not roadmap:
        # Create new roadmap for specified or default role
        target_role_obj = None
        if role_slug:
            target_role_obj = db.query(JobRole).filter(JobRole.slug == role_slug).first()
        if not target_role_obj:
            target_role_obj = db.query(JobRole).first()

        role_title = target_role_obj.title if target_role_obj else "Data Scientist"
        roadmap = Roadmap(
            user_id=user.id,
            role_id=target_role_obj.id if target_role_obj else None,
            title=f"{role_title} Mastery Roadmap",
            target_role=role_title
        )
        db.add(roadmap)
        db.flush()

        # Seed initial tasks for this roadmap
        if target_role_obj:
            default_tasks = generate_default_roadmap_tasks(target_role_obj, db)
            for t_info in default_tasks:
                task = RoadmapTask(
                    roadmap_id=roadmap.id,
                    stage=t_info["stage"],
                    title=t_info["title"],
                    description=t_info["description"],
                    skill_name=t_info["skill_name"],
                    resource_url=t_info["resource_url"],
                    order_index=t_info["order_index"],
                    is_completed=False
                )
                db.add(task)

        # Create Progress record
        progress = Progress(
            user_id=user.id,
            roadmap_id=roadmap.id,
            total_tasks=len(default_tasks) if target_role_obj else 0,
            completed_tasks=0,
            completion_percentage=0.0
        )
        db.add(progress)
        db.commit()
        db.refresh(roadmap)

    return format_roadmap_response(roadmap)

@router.put("/tasks/{task_id}/toggle")
def toggle_task_status(
    task_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(RoadmapTask).join(Roadmap).filter(
        RoadmapTask.id == task_id,
        Roadmap.user_id == user.id
    ).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found or access denied.")

    task.is_completed = not task.is_completed
    db.flush()

    # Recalculate progress
    roadmap = task.roadmap
    total = len(roadmap.tasks)
    completed = sum(1 for t in roadmap.tasks if t.is_completed)
    pct = round((completed / total * 100), 1) if total > 0 else 0.0

    progress = db.query(Progress).filter(Progress.roadmap_id == roadmap.id).first()
    if progress:
        progress.total_tasks = total
        progress.completed_tasks = completed
        progress.completion_percentage = pct

    db.commit()

    return {
        "task_id": task.id,
        "is_completed": task.is_completed,
        "completion_percentage": pct,
        "completed_tasks": completed,
        "total_tasks": total
    }

@router.post("/tasks")
def add_custom_task(
    payload: CustomTaskCreate,
    roadmap_id: int = Query(..., description="ID of roadmap to add task to"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id, Roadmap.user_id == user.id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found.")

    max_order = max([t.order_index for t in roadmap.tasks] or [0])
    new_task = RoadmapTask(
        roadmap_id=roadmap.id,
        stage=payload.stage,
        title=payload.title,
        description=payload.description,
        skill_name=payload.skill_name,
        resource_url=payload.resource_url,
        order_index=max_order + 1,
        is_completed=False
    )
    db.add(new_task)
    db.flush()

    # Update progress
    total = len(roadmap.tasks) + 1
    completed = sum(1 for t in roadmap.tasks if t.is_completed)
    progress = db.query(Progress).filter(Progress.roadmap_id == roadmap.id).first()
    if progress:
        progress.total_tasks = total
        progress.completed_tasks = completed
        progress.completion_percentage = round((completed / total * 100), 1)

    db.commit()
    db.refresh(new_task)

    return {
        "id": new_task.id,
        "stage": new_task.stage,
        "title": new_task.title,
        "description": new_task.description,
        "skill_name": new_task.skill_name,
        "resource_url": new_task.resource_url,
        "is_completed": new_task.is_completed,
        "order_index": new_task.order_index
    }

@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(RoadmapTask).join(Roadmap).filter(
        RoadmapTask.id == task_id,
        Roadmap.user_id == user.id
    ).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")

    roadmap = task.roadmap
    db.delete(task)
    db.flush()

    remaining_tasks = [t for t in roadmap.tasks if t.id != task_id]
    total = len(remaining_tasks)
    completed = sum(1 for t in remaining_tasks if t.is_completed)
    pct = round((completed / total * 100), 1) if total > 0 else 0.0

    progress = db.query(Progress).filter(Progress.roadmap_id == roadmap.id).first()
    if progress:
        progress.total_tasks = total
        progress.completed_tasks = completed
        progress.completion_percentage = pct

    db.commit()

    return {"message": "Task deleted successfully.", "completion_percentage": pct}
