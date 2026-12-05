import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, JobRole, WhatIfScenario
from app.schemas.schemas import (
    WhatIfSimulateRequest, WhatIfSimulateResponse,
    WhatIfScenarioSaveRequest, WhatIfScenarioResponse
)
from app.services.recommendation_engine import compute_career_alignment, normalize_skill

router = APIRouter(prefix="/simulator", tags=["What-If Simulator"])

@router.post("/simulate", response_model=WhatIfSimulateResponse)
def simulate_career_pivot(
    payload: WhatIfSimulateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Computes an in-memory hypothetical career simulation.
    DOES NOT modify or overwrite the user's permanent database profile!
    """
    role = db.query(JobRole).filter(JobRole.slug == payload.target_role_slug).first()
    if not role:
        raise HTTPException(status_code=404, detail=f"Target role '{payload.target_role_slug}' not found.")

    # Current profile baseline skills
    baseline_skills = [s.skill_name for s in user.skills]
    baseline_alignment = compute_career_alignment(baseline_skills, role)

    # Build simulated skill list: (baseline - removed) + added
    removed_norm = {normalize_skill(s) for s in payload.removed_skills}
    retained_skills = [s for s in baseline_skills if normalize_skill(s) not in removed_norm]
    
    # Add newly simulated skills avoiding duplicates
    retained_norm = {normalize_skill(s) for s in retained_skills}
    for s in payload.added_skills:
        clean_s = s.strip()
        if clean_s and normalize_skill(clean_s) not in retained_norm:
            retained_skills.append(clean_s)
            retained_norm.add(normalize_skill(clean_s))

    simulated_alignment = compute_career_alignment(retained_skills, role)
    score_delta = round(simulated_alignment["alignment_score"] - baseline_alignment["alignment_score"], 1)

    # Narrative impact analysis
    if score_delta > 0:
        impact = f"Acquiring these competencies improves your alignment by +{score_delta}% (from {baseline_alignment['alignment_score']}% to {simulated_alignment['alignment_score']}%)."
    elif score_delta < 0:
        impact = f"Removing these skills lowers your alignment by {score_delta}% (from {baseline_alignment['alignment_score']}% to {simulated_alignment['alignment_score']}%)."
    else:
        impact = "These changes have a neutral impact on this particular role's core requirements."

    return {
        "target_role_title": role.title,
        "baseline_skills": baseline_skills,
        "baseline_score": baseline_alignment["alignment_score"],
        "baseline_missing_skills": baseline_alignment["missing_skills"],
        "simulated_skills": retained_skills,
        "simulated_score": simulated_alignment["alignment_score"],
        "simulated_matched_skills": simulated_alignment["matched_skills"],
        "simulated_missing_skills": simulated_alignment["missing_skills"],
        "score_delta": score_delta,
        "impact_analysis": impact
    }

@router.post("/scenarios", response_model=WhatIfScenarioResponse)
def save_simulation_scenario(
    payload: WhatIfScenarioSaveRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role = db.query(JobRole).filter(JobRole.slug == payload.target_role_slug).first()
    if not role:
        raise HTTPException(status_code=404, detail=f"Target role '{payload.target_role_slug}' not found.")

    # Calculate scores for snapshot
    baseline_skills = [s.skill_name for s in user.skills]
    baseline_alignment = compute_career_alignment(baseline_skills, role)

    removed_norm = {normalize_skill(s) for s in payload.removed_skills}
    retained_skills = [s for s in baseline_skills if normalize_skill(s) not in removed_norm]
    retained_norm = {normalize_skill(s) for s in retained_skills}
    for s in payload.added_skills:
        clean_s = s.strip()
        if clean_s and normalize_skill(clean_s) not in retained_norm:
            retained_skills.append(clean_s)
            retained_norm.add(normalize_skill(clean_s))

    simulated_alignment = compute_career_alignment(retained_skills, role)

    scenario = WhatIfScenario(
        user_id=user.id,
        scenario_name=payload.scenario_name,
        target_role=role.title,
        added_skills=json.dumps(payload.added_skills),
        removed_skills=json.dumps(payload.removed_skills),
        hypothetical_projects=json.dumps(payload.hypothetical_projects),
        baseline_score=baseline_alignment["alignment_score"],
        simulated_score=simulated_alignment["alignment_score"],
        matched_skills=json.dumps(simulated_alignment["matched_skills"]),
        missing_skills=json.dumps(simulated_alignment["missing_skills"])
    )
    db.add(scenario)
    db.commit()
    db.refresh(scenario)

    return {
        "id": scenario.id,
        "scenario_name": scenario.scenario_name,
        "target_role": scenario.target_role,
        "added_skills": json.loads(scenario.added_skills) if scenario.added_skills else [],
        "removed_skills": json.loads(scenario.removed_skills) if scenario.removed_skills else [],
        "hypothetical_projects": json.loads(scenario.hypothetical_projects) if scenario.hypothetical_projects else [],
        "baseline_score": scenario.baseline_score,
        "simulated_score": scenario.simulated_score,
        "matched_skills": json.loads(scenario.matched_skills) if scenario.matched_skills else [],
        "missing_skills": json.loads(scenario.missing_skills) if scenario.missing_skills else [],
        "created_at": scenario.created_at
    }

@router.get("/scenarios", response_model=List[WhatIfScenarioResponse])
def get_user_scenarios(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scenarios = db.query(WhatIfScenario).filter(WhatIfScenario.user_id == user.id).order_by(WhatIfScenario.created_at.desc()).all()
    results = []
    for sc in scenarios:
        results.append({
            "id": sc.id,
            "scenario_name": sc.scenario_name,
            "target_role": sc.target_role,
            "added_skills": json.loads(sc.added_skills) if sc.added_skills else [],
            "removed_skills": json.loads(sc.removed_skills) if sc.removed_skills else [],
            "hypothetical_projects": json.loads(sc.hypothetical_projects) if sc.hypothetical_projects else [],
            "baseline_score": sc.baseline_score,
            "simulated_score": sc.simulated_score,
            "matched_skills": json.loads(sc.matched_skills) if sc.matched_skills else [],
            "missing_skills": json.loads(sc.missing_skills) if sc.missing_skills else [],
            "created_at": sc.created_at
        })
    return results

@router.delete("/scenarios/{scenario_id}")
def delete_scenario(scenario_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scenario = db.query(WhatIfScenario).filter(
        WhatIfScenario.id == scenario_id,
        WhatIfScenario.user_id == user.id
    ).first()
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found.")
    db.delete(scenario)
    db.commit()
    return {"message": "Scenario deleted."}
