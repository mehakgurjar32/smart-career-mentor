export interface User {
  id: number;
  email: string;
  full_name: string;
  is_google_user: boolean;
  created_at?: string;
}

export interface UserProfile {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  username?: string;
  avatar_url?: string;
  education?: string;
  qualifications?: string;
  career_interests?: string;
  preferred_fields?: string;
  career_goals?: string;
  experience_level?: string;
  about?: string;
  profile_completion: number;
  current_skills: string[];
  updated_at?: string;
}

export interface UserPreference {
  theme: 'light' | 'dark' | 'system';
  email_notifications: boolean;
  privacy_level: string;
}

export interface JobRole {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  responsibilities: string[];
  required_skills: string[];
  preferred_skills: string[];
  tools: string[];
  technologies: string[];
  learning_requirements: string[];
  related_paths: string[];
  average_salary_range: string;
}

export interface CareerRecommendation {
  role_id: number;
  role_slug: string;
  role_title: string;
  category: string;
  alignment_score: number;
  matched_skills: string[];
  missing_skills: string[];
  additional_skills: string[];
  score_explanation: string;
  average_salary_range: string;
}

export interface SkillGapDetail {
  skill_name: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string;
  is_missing: boolean;
  description: string;
  recommended_resources: {
    title: string;
    url: string;
    provider_source: string;
    difficulty: string;
    duration: string;
  }[];
  practice_suggestions: string[];
}

export interface SkillGapResponse {
  role_title: string;
  alignment_score: number;
  existing_skills: string[];
  missing_skills: SkillGapDetail[];
  preferred_skills: SkillGapDetail[];
}

export interface LearningResource {
  id: number;
  title: string;
  description: string;
  skill_name: string;
  difficulty: string;
  provider_source: string;
  url: string;
  duration: string;
  resource_type: string;
  is_saved: boolean;
  is_completed: boolean;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  required_skills: string[];
  tools: string[];
  difficulty: string;
  learning_outcome: string;
  role_category: string;
  is_saved: boolean;
  status?: string;
}

export interface RoadmapTask {
  id: number;
  stage: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  description?: string;
  skill_name?: string;
  resource_url?: string;
  is_completed: boolean;
  order_index: number;
}

export interface Roadmap {
  id: number;
  target_role: string;
  title: string;
  completion_percentage: number;
  total_tasks: number;
  completed_tasks: number;
  tasks_by_stage: {
    Beginner: RoadmapTask[];
    Intermediate: RoadmapTask[];
    Advanced: RoadmapTask[];
  };
  updated_at?: string;
}

export interface WhatIfSimulation {
  target_role_title: string;
  baseline_skills: string[];
  baseline_score: number;
  baseline_missing_skills: string[];
  simulated_skills: string[];
  simulated_score: number;
  simulated_matched_skills: string[];
  simulated_missing_skills: string[];
  score_delta: number;
  impact_analysis: string;
}

export interface WhatIfScenario {
  id: number;
  scenario_name: string;
  target_role: string;
  added_skills: string[];
  removed_skills: string[];
  hypothetical_projects: string[];
  baseline_score: number;
  simulated_score: number;
  matched_skills: string[];
  missing_skills: string[];
  created_at: string;
}
