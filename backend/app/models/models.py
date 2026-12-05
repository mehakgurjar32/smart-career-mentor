import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey, Index, UniqueConstraint
)
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=True) # Nullable for Google OAuth users
    full_name = Column(String(255), nullable=False)
    is_google_user = Column(Boolean, default=False)
    google_id = Column(String(255), unique=True, nullable=True, index=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    preferences = relationship("UserPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    skills = relationship("UserSkill", back_populates="user", cascade="all, delete-orphan")
    recommendations = relationship("CareerRecommendation", back_populates="user", cascade="all, delete-orphan")
    saved_resources = relationship("SavedResource", back_populates="user", cascade="all, delete-orphan")
    roadmaps = relationship("Roadmap", back_populates="user", cascade="all, delete-orphan")
    progress_records = relationship("Progress", back_populates="user", cascade="all, delete-orphan")
    saved_projects = relationship("SavedProject", back_populates="user", cascade="all, delete-orphan")
    what_if_scenarios = relationship("WhatIfScenario", back_populates="user", cascade="all, delete-orphan")


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    education = Column(String(255), nullable=True) # e.g. B.S. in Computer Science
    qualifications = Column(Text, nullable=True) # Degrees, certifications
    career_interests = Column(Text, nullable=True) # Comma-separated or JSON string
    preferred_fields = Column(Text, nullable=True) # e.g. FinTech, Healthcare, AI
    career_goals = Column(Text, nullable=True)
    experience_level = Column(String(50), default="Entry Level") # Entry Level, Mid Level, Senior
    about = Column(Text, nullable=True)
    profile_completion = Column(Integer, default=20) # 0 to 100 percentage
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="profile")


class UserPreference(Base):
    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    theme = Column(String(20), default="system") # light, dark, system
    email_notifications = Column(Boolean, default=True)
    privacy_level = Column(String(50), default="standard") # standard, private
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="preferences")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, default=0)
    extracted_text = Column(Text, nullable=True)
    parsed_skills = Column(Text, nullable=True) # JSON list of extracted skill strings
    parsed_education = Column(Text, nullable=True) # JSON extracted education
    parsed_experience = Column(Text, nullable=True) # JSON extracted experience
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="resumes")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), unique=True, index=True, nullable=False)
    category = Column(String(100), default="Technical") # Programming, Machine Learning, Data, Cloud, Soft Skills
    description = Column(Text, nullable=True)


class UserSkill(Base):
    __tablename__ = "user_skills"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="SET NULL"), nullable=True)
    skill_name = Column(String(150), nullable=False, index=True)
    proficiency = Column(String(50), default="Intermediate") # Beginner, Intermediate, Advanced, Expert
    verified_source = Column(String(50), default="manual") # manual, resume, assessment
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="skills")
    skill = relationship("Skill")

    __table_args__ = (
        UniqueConstraint('user_id', 'skill_name', name='uq_user_skill_name'),
    )


class JobRole(Base):
    __tablename__ = "job_roles"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    title = Column(String(150), nullable=False, index=True)
    category = Column(String(100), default="Data & AI")
    description = Column(Text, nullable=False)
    responsibilities = Column(Text, nullable=True) # JSON list
    required_skills = Column(Text, nullable=False) # JSON list of core skills
    preferred_skills = Column(Text, nullable=True) # JSON list of nice-to-have skills
    tools = Column(Text, nullable=True) # JSON list of tools/libraries
    technologies = Column(Text, nullable=True) # JSON list of platforms
    learning_requirements = Column(Text, nullable=True) # JSON list of key learning steps
    related_paths = Column(Text, nullable=True) # JSON list of career slug titles
    average_salary_range = Column(String(100), default="$95,000 - $145,000")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    role_skills = relationship("RoleSkill", back_populates="role", cascade="all, delete-orphan")
    recommendations = relationship("CareerRecommendation", back_populates="role", cascade="all, delete-orphan")
    roadmaps = relationship("Roadmap", back_populates="role", cascade="all, delete-orphan")


class RoleSkill(Base):
    __tablename__ = "role_skills"

    id = Column(Integer, primary_key=True, index=True)
    role_id = Column(Integer, ForeignKey("job_roles.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_name = Column(String(150), nullable=False, index=True)
    is_required = Column(Boolean, default=True)
    importance_weight = Column(Float, default=1.0) # 1.0 = standard, 1.5 = critical

    role = relationship("JobRole", back_populates="role_skills")


class CareerRecommendation(Base):
    __tablename__ = "career_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    role_id = Column(Integer, ForeignKey("job_roles.id", ondelete="CASCADE"), nullable=False, index=True)
    alignment_score = Column(Float, default=0.0) # 0 to 100
    matched_skills = Column(Text, nullable=True) # JSON list
    missing_skills = Column(Text, nullable=True) # JSON list
    score_explanation = Column(Text, nullable=True)
    calculated_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="recommendations")
    role = relationship("JobRole", back_populates="recommendations")

    __table_args__ = (
        UniqueConstraint('user_id', 'role_id', name='uq_user_role_rec'),
    )


class LearningResource(Base):
    __tablename__ = "learning_resources"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    skill_name = Column(String(150), nullable=False, index=True)
    difficulty = Column(String(50), default="Intermediate") # Beginner, Intermediate, Advanced
    provider_source = Column(String(100), default="Official Docs") # Coursera, freeCodeCamp, Kaggle, edX, MDN, etc.
    url = Column(String(500), nullable=False)
    duration = Column(String(50), default="4-6 hours")
    resource_type = Column(String(50), default="Course") # Course, Interactive Tutorial, Documentation, Book
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    saved_by = relationship("SavedResource", back_populates="resource", cascade="all, delete-orphan")


class SavedResource(Base):
    __tablename__ = "saved_resources"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    resource_id = Column(Integer, ForeignKey("learning_resources.id", ondelete="CASCADE"), nullable=False, index=True)
    is_completed = Column(Boolean, default=False)
    saved_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="saved_resources")
    resource = relationship("LearningResource", back_populates="saved_by")

    __table_args__ = (
        UniqueConstraint('user_id', 'resource_id', name='uq_user_saved_res'),
    )


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    role_id = Column(Integer, ForeignKey("job_roles.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(200), nullable=False)
    target_role = Column(String(150), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="roadmaps")
    role = relationship("JobRole", back_populates="roadmaps")
    tasks = relationship("RoadmapTask", back_populates="roadmap", cascade="all, delete-orphan", order_by="RoadmapTask.order_index")
    progress = relationship("Progress", back_populates="roadmap", uselist=False, cascade="all, delete-orphan")


class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"

    id = Column(Integer, primary_key=True, index=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id", ondelete="CASCADE"), nullable=False, index=True)
    stage = Column(String(50), nullable=False) # Beginner, Intermediate, Advanced
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    skill_name = Column(String(150), nullable=True)
    resource_url = Column(String(500), nullable=True)
    is_completed = Column(Boolean, default=False)
    order_index = Column(Integer, default=0)

    roadmap = relationship("Roadmap", back_populates="tasks")


class Progress(Base):
    __tablename__ = "progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id", ondelete="CASCADE"), nullable=False, index=True)
    total_tasks = Column(Integer, default=0)
    completed_tasks = Column(Integer, default=0)
    completion_percentage = Column(Float, default=0.0)
    last_active_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="progress_records")
    roadmap = relationship("Roadmap", back_populates="progress")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    required_skills = Column(Text, nullable=False) # JSON list
    tools = Column(Text, nullable=True) # JSON list
    difficulty = Column(String(50), default="Intermediate") # Beginner, Intermediate, Advanced
    learning_outcome = Column(Text, nullable=False)
    role_category = Column(String(100), default="General Tech")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    saved_by = relationship("SavedProject", back_populates="project", cascade="all, delete-orphan")


class SavedProject(Base):
    __tablename__ = "saved_projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(50), default="planned") # planned, in_progress, completed
    saved_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="saved_projects")
    project = relationship("Project", back_populates="saved_by")

    __table_args__ = (
        UniqueConstraint('user_id', 'project_id', name='uq_user_saved_proj'),
    )


class WhatIfScenario(Base):
    __tablename__ = "what_if_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    scenario_name = Column(String(200), default="Scenario")
    target_role = Column(String(150), nullable=False)
    added_skills = Column(Text, nullable=True) # JSON list of hypothetical skills
    removed_skills = Column(Text, nullable=True) # JSON list
    hypothetical_projects = Column(Text, nullable=True) # JSON list of project names
    baseline_score = Column(Float, default=0.0)
    simulated_score = Column(Float, default=0.0)
    matched_skills = Column(Text, nullable=True) # JSON list
    missing_skills = Column(Text, nullable=True) # JSON list
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="what_if_scenarios")
