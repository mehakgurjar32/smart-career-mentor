import json
import math
from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session
from app.models.models import JobRole, UserSkill, LearningResource

def normalize_skill(skill: str) -> str:
    return skill.strip().lower()

def compute_career_alignment(
    user_skills: List[str],
    role: JobRole
) -> Dict[str, Any]:
    """
    Computes a transparent, weighted profile alignment score between user skills and a job role.
    
    Formula breakdown:
    - 70% Weight on Core Required Skills Match Rate
    - 20% Weight on Preferred/Nice-to-Have Skills Match Rate
    - 10% Weight on Semantic Profile Overlap (via TF-IDF vector similarity)
    
    Returns structured metrics including matched, missing, and priority categorization.
    """
    req_skills = json.loads(role.required_skills) if role.required_skills else []
    pref_skills = json.loads(role.preferred_skills) if role.preferred_skills else []

    user_skills_norm = {normalize_skill(s): s for s in user_skills}
    req_skills_norm = {normalize_skill(s): s for s in req_skills}
    pref_skills_norm = {normalize_skill(s): s for s in pref_skills}

    # 1. Required skills matching
    matched_req = []
    missing_req = []
    for s_norm, original_name in req_skills_norm.items():
        if s_norm in user_skills_norm:
            matched_req.append(original_name)
        else:
            missing_req.append(original_name)

    # 2. Preferred skills matching
    matched_pref = []
    missing_pref = []
    for s_norm, original_name in pref_skills_norm.items():
        if s_norm in user_skills_norm:
            matched_pref.append(original_name)
        else:
            missing_pref.append(original_name)

    # Calculate subscores
    req_ratio = len(matched_req) / len(req_skills) if req_skills else 0.0
    pref_ratio = len(matched_pref) / len(pref_skills) if pref_skills else 0.0

    # 3. Vector TF-IDF Cosine Similarity Overlap (textual semantics)
    user_text = " ".join(user_skills) if user_skills else "none"
    role_all_skills = req_skills + pref_skills
    role_text = f"{role.title} {role.description} " + " ".join(role_all_skills)

    try:
        vectorizer = TfidfVectorizer()
        tfidf_matrix = vectorizer.fit_transform([user_text, role_text])
        cos_sim = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
    except Exception:
        cos_sim = 0.0

    # Composite alignment score: 70% Required + 20% Preferred + 10% Semantic
    raw_score = (req_ratio * 70.0) + (pref_ratio * 20.0) + (cos_sim * 10.0)
    # Clamp between 0 and 100 with 1 decimal place
    alignment_score = max(0.0, min(100.0, round(raw_score, 1)))

    matched_skills_all = matched_req + matched_pref
    missing_skills_all = missing_req + missing_pref

    # Additional skills that user possesses which are outside this role's explicit list
    role_known = set(req_skills_norm.keys()) | set(pref_skills_norm.keys())
    additional_skills = [s for s in user_skills if normalize_skill(s) not in role_known]

    explanation = (
        f"Alignment Score of {alignment_score}% is based on: "
        f"{len(matched_req)} of {len(req_skills)} required core skills matched ({round(req_ratio * 100)}%), "
        f"{len(matched_pref)} of {len(pref_skills)} preferred skills matched ({round(pref_ratio * 100)}%), "
        f"and a {round(cos_sim * 100)}% contextual profile similarity index. "
        "Note: This score evaluates technical syllabus alignment and does not represent hiring probability."
    )

    return {
        "role_id": role.id,
        "role_slug": role.slug,
        "role_title": role.title,
        "category": role.category,
        "alignment_score": alignment_score,
        "matched_skills": matched_skills_all,
        "missing_skills": missing_skills_all,
        "matched_required": matched_req,
        "missing_required": missing_req,
        "matched_preferred": matched_pref,
        "missing_preferred": missing_pref,
        "additional_skills": additional_skills,
        "score_explanation": explanation,
        "average_salary_range": role.average_salary_range
    }

def get_skill_gap_breakdown(
    db: Session,
    user_skills: List[str],
    role: JobRole
) -> Dict[str, Any]:
    """Generates detailed priority-based skill gap analysis with recommended resources."""
    alignment = compute_career_alignment(user_skills, role)
    missing_req = alignment["missing_required"]
    missing_pref = alignment["missing_preferred"]

    missing_details = []
    # High Priority: Required skills missing
    for s in missing_req:
        resources = db.query(LearningResource).filter(LearningResource.skill_name.ilike(s)).all()
        missing_details.append({
            "skill_name": s,
            "priority": "High",
            "category": "Core Requirement",
            "is_missing": True,
            "description": f"Mandatory foundational skill for {role.title}.",
            "recommended_resources": [
                {
                    "title": r.title,
                    "url": r.url,
                    "provider_source": r.provider_source,
                    "difficulty": r.difficulty,
                    "duration": r.duration
                } for r in resources
            ],
            "practice_suggestions": [
                f"Complete a structured {s} practical module",
                f"Build a mini-project applying {s} in real-world scenarios",
                f"Solve 5 practice challenges focused on {s}"
            ]
        })

    # Medium Priority: Preferred skills missing
    preferred_details = []
    for s in missing_pref:
        resources = db.query(LearningResource).filter(LearningResource.skill_name.ilike(s)).all()
        detail = {
            "skill_name": s,
            "priority": "Medium",
            "category": "Preferred Competency",
            "is_missing": True,
            "description": f"Highly valued skill that differentiates strong {role.title} candidates.",
            "recommended_resources": [
                {
                    "title": r.title,
                    "url": r.url,
                    "provider_source": r.provider_source,
                    "difficulty": r.difficulty,
                    "duration": r.duration
                } for r in resources
            ],
            "practice_suggestions": [
                f"Review best practices and workflow integration for {s}",
                f"Incorporate {s} into your capstone project"
            ]
        }
        missing_details.append(detail)
        preferred_details.append(detail)

    return {
        "role_title": role.title,
        "alignment_score": alignment["alignment_score"],
        "existing_skills": user_skills,
        "missing_skills": missing_details,
        "preferred_skills": preferred_details
    }
