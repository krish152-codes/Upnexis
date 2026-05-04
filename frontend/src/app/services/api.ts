// src/app/services/api.ts
// Central API client for all backend calls

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getToken(): string | null {
  return localStorage.getItem('upnexis_token');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Request failed');
  }
  return data as T;
}

const get = <T>(path: string) => request<T>('GET', path);
const post = <T>(path: string, body: unknown) => request<T>('POST', path, body);
const put = <T>(path: string, body: unknown) => request<T>('PUT', path, body);
const patch = <T>(path: string, body: unknown) => request<T>('PATCH', path, body);
const del = <T>(path: string) => request<T>('DELETE', path);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data: {
    name: string; email: string; password: string;
    branch?: string; year?: string; phone?: string;
    location?: string; bio?: string; headline?: string;
  }) => post<{ access_token: string; user: any }>('/auth/register', data),

  login: (email: string, password: string) =>
    post<{ access_token: string; user: any }>('/auth/login', { email, password }),

  me: () => get<any>('/auth/me'),
  updateProfile: (data: any) => put<any>('/auth/me', data),
};

// ── Domains ───────────────────────────────────────────────────────────────────
export const domainsAPI = {
  list: () => get<any[]>('/domains'),
  add: (data: { name: string; category: string; is_custom?: boolean }) =>
    post<any>('/domains', data),
  update: (id: string, data: any) => put<any>(`/domains/${id}`, data),
  remove: (id: string) => del<void>(`/domains/${id}`),
};

// ── Skills ────────────────────────────────────────────────────────────────────
export const skillsAPI = {
  list: (domain?: string) =>
    get<any[]>(`/skills${domain ? `?domain=${encodeURIComponent(domain)}` : ''}`),
  add: (data: { name: string; domain: string; proficiency: string; technologies: string[] }) =>
    post<any>('/skills', data),
  update: (id: string, data: any) => put<any>(`/skills/${id}`, data),
  remove: (id: string) => del<void>(`/skills/${id}`),
};

// ── Tasks ─────────────────────────────────────────────────────────────────────
export const tasksAPI = {
  list: (params?: { domain?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.domain) qs.set('domain', params.domain);
    if (params?.status) qs.set('status', params.status);
    const q = qs.toString();
    return get<any[]>(`/tasks${q ? `?${q}` : ''}`);
  },
  create: (data: any) => post<any>('/tasks', data),
  createBulk: (tasks: any[]) => post<any[]>('/tasks/bulk', tasks),
  update: (id: string, data: any) => put<any>(`/tasks/${id}`, data),
  updateStatus: (id: string, status: string) =>
    patch<any>(`/tasks/${id}/status`, { status }),
  remove: (id: string) => del<void>(`/tasks/${id}`),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiAPI = {
  generateTasks: (data: {
    domain: string; skill_level: string; goal_type: string;
    skills: string[]; technologies: string[];
  }) => post<{ tasks: any[]; count: number }>('/ai/generate-tasks', data),

  generateTest: (data: {
    domain: string; task_id: string; task_title: string;
    difficulty: string; skills: string[];
  }) => post<{ questions: any[]; count: number }>('/ai/generate-test', data),

  explain: (data: { concept: string; domain: string; level: string }) =>
    post<{ explanation: string; concept: string; domain: string }>('/ai/explain', data),
};

// ── Tests ─────────────────────────────────────────────────────────────────────
export const testsAPI = {
  get: (taskId: string) => get<any>(`/test/${taskId}`),
  submit: (task_id: string, answers: string[]) =>
    post<any>('/test/submit', { task_id, answers }),
};

// ── Resume ────────────────────────────────────────────────────────────────────
export const resumeAPI = {
  get: () => get<any>('/resume'),
  save: (data: any) => put<any>('/resume', data),
};

// ── Certificates ──────────────────────────────────────────────────────────────
export const certificatesAPI = {
  list: () => get<any[]>('/certificates'),
  add: (data: { title: string; issuer: string; date: string; credential_url?: string }) =>
    post<any>('/certificates', data),
  update: (id: string, data: any) => put<any>(`/certificates/${id}`, data),
  remove: (id: string) => del<void>(`/certificates/${id}`),
};

// ── Achievements ──────────────────────────────────────────────────────────────
export const achievementsAPI = {
  list: () => get<any[]>('/achievements'),
  add: (data: { title: string; description: string; date: string }) =>
    post<any>('/achievements', data),
  update: (id: string, data: any) => put<any>(`/achievements/${id}`, data),
  remove: (id: string) => del<void>(`/achievements/${id}`),
};

// ── Social ────────────────────────────────────────────────────────────────────
export const socialAPI = {
  list: () => get<any[]>('/social'),
  add: (data: { platform: string; url: string; include_in_resume?: boolean }) =>
    post<any>('/social', data),
  update: (id: string, data: any) => put<any>(`/social/${id}`, data),
  remove: (id: string) => del<void>(`/social/${id}`),
};

// ── Analytics ─────────────────────────────────────────────────────────────────
export const analyticsAPI = {
  get: () => get<any>('/analytics'),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: () => get<any[]>('/notifications'),
  markRead: (id: string) => put<any>(`/notifications/${id}/read`, {}),
  markAllRead: () => put<any>('/notifications/read-all', {}),
  remove: (id: string) => del<void>(`/notifications/${id}`),
};

// ── Projects ──────────────────────────────────────────────────────────────────
export const projectsAPI = {
  list: (params?: { domain?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.domain) qs.set('domain', params.domain);
    if (params?.status) qs.set('status', params.status);
    const q = qs.toString();
    return get<any[]>(`/projects${q ? `?${q}` : ''}`);
  },
  create: (data: any) => post<any>('/projects', data),
  createBulk: (projects: any[]) => post<any[]>('/projects/bulk', projects),
  update: (id: string, data: any) => put<any>(`/projects/${id}`, data),
  remove: (id: string) => del<void>(`/projects/${id}`),
};

// ── AI Extended ───────────────────────────────────────────────────────────────
export const aiExtendedAPI = {
  mentorChat: (message: string, history: any[]) =>
    post<{ response: string }>('/ai/mentor', { message, history }),

  careerRoadmap: (domain: string, current_skills: string[], goal: string) =>
    post<any>('/ai/career-roadmap', { domain, current_skills, goal }),

  atsScore: (resume_text: string, job_description: string) =>
    post<any>('/ai/ats-score', { resume_text, job_description }),

  generateProjects: (domain: string, level: string, goal: string) =>
    post<{ projects: any[] }>('/ai/generate-projects', { domain, level, goal }),
};

// ── Jobs (Adzuna real-time) ───────────────────────────────────────────────────
export const jobsAPI = {
  list: (params?: { domain?: string; location?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (params?.domain) qs.set('domain', params.domain);
    if (params?.location) qs.set('location', params.location);
    if (params?.page) qs.set('page', String(params.page));
    const q = qs.toString();
    return get<{
      jobs: any[];
      total: number;
      page: number;
      domain: string;
      keywords_used: string;
      source: string;
      note?: string;
    }>(`/jobs${q ? `?${q}` : ''}`);
  },
};

// ── AI Match Score ────────────────────────────────────────────────────────────
export const matchScoreAPI = {
  compute: (user_skills: string[], job_description: string) =>
    post<{
      match_score: string;
      match_percentage: number;
      missing_skills: string[];
      matching_skills: string[];
      suggestions: string;
    }>('/ai/match-score', { user_skills, job_description }),
};

// ── AI Skill Generator ────────────────────────────────────────────────────────
export const skillGeneratorAPI = {
  generate: (domain: string) =>
    post<{
      skills: Array<{ name: string; category: string; level: string; description: string; relevance: string }>;
      domain: string;
      count: number;
    }>('/ai/generate-skills', { domain }),
};
