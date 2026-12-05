const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

export const getAuthToken = (): string | null => {
  return localStorage.getItem('scm_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('scm_token', token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem('scm_token');
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Do not set Content-Type if body is FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'An unexpected error occurred';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = response.statusText || `HTTP ${response.status}`;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export const api = {
  // Auth
  register: (data: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  googleAuth: (data: any) => request<any>('/auth/google', { method: 'POST', body: JSON.stringify(data) }),
  getAuthConfig: () => request<any>('/auth/config'),
  forgotPassword: (email: string) => request<any>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  changePassword: (data: any) => request<any>('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request<any>('/auth/me'),

  // Profile & Preferences
  getProfile: () => request<any>('/profile'),
  updateProfile: (data: any) => request<any>('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  uploadAvatar: (formData: FormData) => request<any>('/profile/avatar', { method: 'POST', body: formData }),
  getUserSkills: () => request<any[]>('/profile/skills'),
  addUserSkill: (data: { skill_name: string; proficiency?: string }) => request<any>('/profile/skills', { method: 'POST', body: JSON.stringify(data) }),
  removeUserSkill: (skillName: string) => request<any>(`/profile/skills/${encodeURIComponent(skillName)}`, { method: 'DELETE' }),
  getPreferences: () => request<any>('/profile/preferences'),
  updatePreferences: (data: any) => request<any>('/profile/preferences', { method: 'PUT', body: JSON.stringify(data) }),
  deleteAccount: () => request<any>('/profile/account', { method: 'DELETE' }),

  // Onboarding
  completeOnboarding: (data: any) => request<any>('/onboarding/complete', { method: 'POST', body: JSON.stringify(data) }),

  // Dashboard
  getDashboardOverview: () => request<any>('/dashboard/overview'),

  // Resume Analyzer
  uploadResume: (formData: FormData) => request<any>('/resume/upload', { method: 'POST', body: formData }),
  confirmSkills: (skills: string[]) => request<any>('/resume/confirm-skills', { method: 'POST', body: JSON.stringify({ confirmed_skills: skills }) }),
  getLatestResume: () => request<any>('/resume/latest'),

  // Careers & Recommendations
  getCareers: (search?: string, category?: string) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    return request<any[]>(`/careers?${params.toString()}`);
  },
  getCareerCategories: () => request<string[]>('/careers/categories'),
  getCareerDetail: (slug: string) => request<any>(`/careers/${slug}`),
  compareCareers: (slugs: string[]) => request<any[]>(`/careers/compare/multiple?slugs=${encodeURIComponent(slugs.join(','))}`),
  getRecommendations: () => request<any[]>('/recommendations'),

  // Skill Gap Analysis
  getSkillGap: (roleSlug?: string) => {
    const url = roleSlug ? `/skill-gap?role_slug=${encodeURIComponent(roleSlug)}` : '/skill-gap';
    return request<any>(url);
  },

  // Learning Resources
  getResources: (skill?: string, difficulty?: string) => {
    const params = new URLSearchParams();
    if (skill) params.append('skill', skill);
    if (difficulty) params.append('difficulty', difficulty);
    return request<any[]>(`/resources?${params.toString()}`);
  },
  toggleSaveResource: (id: number) => request<any>(`/resources/${id}/save`, { method: 'POST' }),
  toggleCompleteResource: (id: number) => request<any>(`/resources/${id}/complete`, { method: 'PUT' }),

  // Projects
  getProjects: (difficulty?: string) => {
    const url = difficulty ? `/projects?difficulty=${encodeURIComponent(difficulty)}` : '/projects';
    return request<any[]>(url);
  },
  toggleSaveProject: (id: number) => request<any>(`/projects/${id}/save`, { method: 'POST' }),

  // Roadmap & Progress
  getRoadmap: (roleSlug?: string) => {
    const url = roleSlug ? `/roadmap?role_slug=${encodeURIComponent(roleSlug)}` : '/roadmap';
    return request<any>(url);
  },
  toggleRoadmapTask: (taskId: number) => request<any>(`/roadmap/tasks/${taskId}/toggle`, { method: 'PUT' }),
  addCustomTask: (roadmapId: number, taskData: any) => request<any>(`/roadmap/tasks?roadmap_id=${roadmapId}`, { method: 'POST', body: JSON.stringify(taskData) }),
  deleteRoadmapTask: (taskId: number) => request<any>(`/roadmap/tasks/${taskId}`, { method: 'DELETE' }),

  // What-If Simulator
  simulateWhatIf: (data: any) => request<any>('/simulator/simulate', { method: 'POST', body: JSON.stringify(data) }),
  saveScenario: (data: any) => request<any>('/simulator/scenarios', { method: 'POST', body: JSON.stringify(data) }),
  getScenarios: () => request<any[]>('/simulator/scenarios'),
  deleteScenario: (id: number) => request<any>(`/simulator/scenarios/${id}`, { method: 'DELETE' }),
};
