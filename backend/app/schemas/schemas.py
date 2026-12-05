from typing import Optional, List, Any
from datetime import datetime
from pydantic import BaseModel, EmailStr

# --- Auth Schemas ---
class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    confirm_password: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    remember_me: Optional[bool] = False

class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None  # Google ID token
    code: Optional[str] = None        # OAuth authorization code

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Any

class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str

# --- Profile & Preferences Schemas ---
class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    education: Optional[str] = None
    qualifications: Optional[str] = None
    career_interests: Optional[str] = None
    preferred_fields: Optional[str] = None
    career_goals: Optional[str] = None
    experience_level: Optional[str] = None
    about: Optional[str] = None

class ProfileResponse(BaseModel):
    id: int
    user_id: int
    full_name: str
    email: str
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    education: Optional[str] = None
    qualifications: Optional[str] = None
    career_interests: Optional[str] = None
    preferred_fields: Optional[str] = None
    career_goals: Optional[str] = None
    experience_level: Optional[str] = None
    about: Optional[str] = None
    profile_completion: int
    current_skills: List[str] = []
    updated_at: Optional[datetime] = None

class PreferenceUpdate(BaseModel):
    theme: Optional[str] = None
    email_notifications: Optional[bool] = None
    privacy_level: Optional[str] = None

class PreferenceResponse(BaseModel):
    theme: str
    email_notifications: bool
    privacy_level: str

# --- Skills Schemas ---
class SkillAdd(BaseModel):
    skill_name: str
    proficiency: Optional[str] = "Intermediate"

class SkillRemove(BaseModel):
    skill_name: str

class UserSkillResponse(BaseModel):
    id: int
    skill_name: str
    proficiency: str
    verified_source: str
    created_at: datetime

# --- Resume Schemas ---
class ResumeParseResponse(BaseModel):
    id: int
    filename: str
    extracted_skills: List[str]
    extracted_education: List[str]
    extracted_experience: List[str]
    text_preview: str

class ResumeConfirmSkills(BaseModel):
    confirmed_skills: List[str]

# --- Careers & Recommendations Schemas ---
class JobRoleResponse(BaseModel):
    id: int
    slug: str
    title: str
    category: str
    description: str
    responsibilities: List[str]
    required_skills: List[str]
    preferred_skills: List[str]
    tools: List[str]
    technologies: List[str]
    learning_requirements: List[str]
    related_paths: List[str]
    average_salary_range: str

class CareerRecommendationResponse(BaseModel):
    role_id: int
    role_slug: str
    role_title: str
    category: str
    alignment_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    additional_skills: List[str]
    score_explanation: str
    average_salary_range: str

class SkillGapDetail(BaseModel):
    skill_name: str
    priority: str # High, Medium, Low
    category: str
    is_missing: bool
    description: str
    recommended_resources: List[Any] = []
    practice_suggestions: List[str] = []

class SkillGapResponse(BaseModel):
    role_title: str
    alignment_score: float
    existing_skills: List[str]
    missing_skills: List[SkillGapDetail]
    preferred_skills: List[SkillGapDetail]

# --- Learning Resources Schemas ---
class LearningResourceResponse(BaseModel):
    id: int
    title: str
    description: str
    skill_name: str
    difficulty: str
    provider_source: str
    url: str
    duration: str
    resource_type: str
    is_saved: bool = False
    is_completed: bool = False

# --- Projects Schemas ---
class ProjectResponse(BaseModel):
    id: int
    title: str
    description: str
    required_skills: List[str]
    tools: List[str]
    difficulty: str
    learning_outcome: str
    role_category: str
    is_saved: bool = False
    status: Optional[str] = None

# --- Roadmap Schemas ---
class RoadmapTaskResponse(BaseModel):
    id: int
    stage: str
    title: str
    description: Optional[str]
    skill_name: Optional[str]
    resource_url: Optional[str]
    is_completed: bool
    order_index: int

class RoadmapResponse(BaseModel):
    id: int
    target_role: str
    title: str
    completion_percentage: float
    total_tasks: int
    completed_tasks: int
    tasks_by_stage: dict
    updated_at: Optional[datetime] = None

class RoadmapTaskToggle(BaseModel):
    is_completed: bool

class CustomTaskCreate(BaseModel):
    stage: str
    title: str
    description: Optional[str] = None
    skill_name: Optional[str] = None
    resource_url: Optional[str] = None

# --- What-If Simulator Schemas ---
class WhatIfSimulateRequest(BaseModel):
    target_role_slug: str
    added_skills: List[str] = []
    removed_skills: List[str] = []
    hypothetical_projects: List[str] = []

class WhatIfSimulateResponse(BaseModel):
    target_role_title: str
    baseline_skills: List[str]
    baseline_score: float
    baseline_missing_skills: List[str]
    simulated_skills: List[str]
    simulated_score: float
    simulated_matched_skills: List[str]
    simulated_missing_skills: List[str]
    score_delta: float
    impact_analysis: str

class WhatIfScenarioSaveRequest(BaseModel):
    scenario_name: str
    target_role_slug: str
    added_skills: List[str] = []
    removed_skills: List[str] = []
    hypothetical_projects: List[str] = []

class WhatIfScenarioResponse(BaseModel):
    id: int
    scenario_name: str
    target_role: str
    added_skills: List[str]
    removed_skills: List[str]
    hypothetical_projects: List[str]
    baseline_score: float
    simulated_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    created_at: datetime
