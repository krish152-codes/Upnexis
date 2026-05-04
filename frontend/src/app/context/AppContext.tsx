// src/app/context/AppContext.tsx
// Fully connected to backend API — replaces the old mock version

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, domainsAPI, skillsAPI, tasksAPI, certificatesAPI, achievementsAPI, socialAPI, projectsAPI } from '../services/api';

// ─── Interfaces ────────────────────────────────────────────────────────────────

export interface TestQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface TestResult {
  score: number;
  totalQuestions: number;
  passed: boolean;
  completedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'not-started' | 'in-progress' | 'completed';
  domain: string;
  skills: string[];
  technologies: string[];
  outcome: string;
  estimatedTime?: string;
  goalType?: 'learning' | 'job' | 'research';
  createdAt: Date;
  completedAt?: Date;
  notes?: string;
  hasTest?: boolean;
  testQuestions?: TestQuestion[];
  testResult?: TestResult;
}

export interface Domain {
  id: string;
  name: string;
  category: string;
  isCustom: boolean;
}

export interface SkillDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: Date;
  url?: string;
}

export interface Skill {
  id: string;
  name: string;
  domain: string;
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  technologies: string[];
  documents?: SkillDocument[];
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface SocialLink {
  id: string;
  platform: 'github' | 'linkedin' | 'twitter' | 'instagram' | 'portfolio' | 'other';
  url: string;
  includeInResume: boolean;
}

export interface User {
  name: string;
  email: string;
  phone?: string;
  location?: string;
  branch: string;
  year: string;
  bio?: string;
  headline?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  domain: string;
  careerGoal: string;
  status: 'not-started' | 'in-progress' | 'completed';
  techStack: string[];
  outcomes: string[];
  milestones: ProjectMilestone[];
  githubUrl?: string;
  liveUrl?: string;
  createdAt: Date;
  completedAt?: Date;
  notes?: string;
}

export interface CustomTemplateSettings {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: { heading: number; body: number };
  colors: { primary: string; secondary: string; text: string };
  sections: string[];
  layout: 'single-column' | 'two-column';
}

interface AppContextType {
  user: User | null;
  tasks: Task[];
  domains: Domain[];
  skills: Skill[];
  certificates: Certificate[];
  achievements: Achievement[];
  socialLinks: SocialLink[];
  projects: Project[];
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;

  login: (email: string, password: string) => Promise<void>;
  signup: (user: User & { password: string }) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;

  addTasks: (tasks: Task[]) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: Task['status']) => void;

  addDomain: (domain: Omit<Domain, 'id'>) => Promise<void>;
  updateDomain: (id: string, domain: Partial<Domain>) => Promise<void>;
  deleteDomain: (id: string) => Promise<void>;

  addSkill: (skill: Omit<Skill, 'id'>) => Promise<void>;
  updateSkill: (id: string, skill: Partial<Skill>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;

  addCertificate: (certificate: Omit<Certificate, 'id'>) => Promise<void>;
  updateCertificate: (id: string, certificate: Partial<Certificate>) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;

  addAchievement: (achievement: Omit<Achievement, 'id'>) => Promise<void>;
  updateAchievement: (id: string, achievement: Partial<Achievement>) => Promise<void>;
  deleteAchievement: (id: string) => Promise<void>;

  addSocialLink: (link: Omit<SocialLink, 'id'>) => Promise<void>;
  updateSocialLink: (id: string, link: Partial<SocialLink>) => Promise<void>;
  deleteSocialLink: (id: string) => Promise<void>;

  addSkillDocument: (skillId: string, document: Omit<SkillDocument, 'id'>) => void;
  deleteSkillDocument: (skillId: string, documentId: string) => void;

  customTemplate: CustomTemplateSettings | null;
  saveCustomTemplate: (template: CustomTemplateSettings) => void;

  submitTest: (taskId: string, answers: number[]) => TestResult;

  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<void>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  updateProjectStatus: (id: string, status: Project['status']) => Promise<void>;
  toggleMilestone: (projectId: string, milestoneId: string) => void;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function mapTask(t: any): Task {
  return {
    id: t._id || t.id,
    title: t.title,
    description: t.description,
    difficulty: t.difficulty,
    status: t.status,
    domain: t.domain,
    skills: t.skills || [],
    technologies: t.technologies || [],
    outcome: t.outcome || '',
    estimatedTime: t.estimated_time || t.estimatedTime,
    goalType: t.goal_type || t.goalType,
    createdAt: new Date(t.created_at || t.createdAt || Date.now()),
    completedAt: t.completed_at ? new Date(t.completed_at) : undefined,
    notes: t.notes,
    hasTest: t.has_test || t.hasTest,
    testQuestions: t.test_questions || t.testQuestions,
    testResult: t.test_result || t.testResult,
  };
}

function mapDomain(d: any): Domain {
  return {
    id: d._id || d.id,
    name: d.name,
    category: d.category || '',
    isCustom: d.is_custom || d.isCustom || false,
  };
}

function mapSkill(s: any): Skill {
  return {
    id: s._id || s.id,
    name: s.name,
    domain: s.domain,
    proficiency: s.proficiency,
    technologies: s.technologies || [],
    documents: s.documents || [],
  };
}

function mapCert(c: any): Certificate {
  return { id: c._id || c.id, title: c.title, issuer: c.issuer, date: c.date, credentialUrl: c.credential_url || c.credentialUrl };
}

function mapAchievement(a: any): Achievement {
  return { id: a._id || a.id, title: a.title, description: a.description, date: a.date };
}

function mapSocialLink(l: any): SocialLink {
  return { id: l._id || l.id, platform: l.platform, url: l.url, includeInResume: l.include_in_resume ?? l.includeInResume ?? false };
}

function mapProject(p: any): Project {
  return {
    id: p._id || p.id,
    title: p.title,
    description: p.description,
    level: p.level,
    domain: p.domain,
    careerGoal: p.career_goal || p.careerGoal || '',
    status: p.status,
    techStack: p.tech_stack || p.techStack || [],
    outcomes: p.outcomes || [],
    milestones: (p.milestones || []).map((m: any) => ({ id: m._id || m.id || m.title, title: m.title, completed: m.completed || false })),
    githubUrl: p.github_url || p.githubUrl,
    liveUrl: p.live_url || p.liveUrl,
    createdAt: new Date(p.created_at || p.createdAt || Date.now()),
    completedAt: p.completed_at ? new Date(p.completed_at) : undefined,
    notes: p.notes,
  };
}

// ─── Context ───────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [customTemplate, setCustomTemplate] = useState<CustomTemplateSettings | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // ── Bootstrap: restore session on page load ──
  useEffect(() => {
    const token = localStorage.getItem('upnexis_token');
    if (!token) return;
    (async () => {
      try {
        const me = await authAPI.me();
        setUser(me);
        setIsAuthenticated(true);
        await loadAllData();
      } catch {
        localStorage.removeItem('upnexis_token');
      }
    })();
  }, []);

  async function loadAllData() {
    try {
      const [d, s, t, c, a, sl, p] = await Promise.allSettled([
        domainsAPI.list(),
        skillsAPI.list(),
        tasksAPI.list(),
        certificatesAPI.list(),
        achievementsAPI.list(),
        socialAPI.list(),
        projectsAPI.list(),
      ]);
      if (d.status === 'fulfilled') setDomains((d.value as any[]).map(mapDomain));
      if (s.status === 'fulfilled') setSkills((s.value as any[]).map(mapSkill));
      if (t.status === 'fulfilled') setTasks((t.value as any[]).map(mapTask));
      if (c.status === 'fulfilled') setCertificates((c.value as any[]).map(mapCert));
      if (a.status === 'fulfilled') setAchievements((a.value as any[]).map(mapAchievement));
      if (sl.status === 'fulfilled') setSocialLinks((sl.value as any[]).map(mapSocialLink));
      if (p.status === 'fulfilled') setProjects((p.value as any[]).map(mapProject));
    } catch (e) {
      console.error('Failed to load data:', e);
    }
  }

  // ── Auth ──────────────────────────────────────────────────────────────────────

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const res = await authAPI.login(email, password);
      localStorage.setItem('upnexis_token', res.access_token);
      setUser(res.user);
      setIsAuthenticated(true);
      await loadAllData();
    } catch (e: any) {
      setAuthError(e.message || 'Login failed');
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: User & { password: string }) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const res = await authAPI.register(userData);
      localStorage.setItem('upnexis_token', res.access_token);
      setUser(res.user);
      setIsAuthenticated(true);
    } catch (e: any) {
      setAuthError(e.message || 'Registration failed');
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('upnexis_token');
    setUser(null);
    setTasks([]);
    setDomains([]);
    setSkills([]);
    setCertificates([]);
    setAchievements([]);
    setSocialLinks([]);
    setProjects([]);
    setIsAuthenticated(false);
  };

  const updateUser = async (updatedUser: User) => {
    await authAPI.updateProfile(updatedUser);
    setUser(updatedUser);
  };

  // ── Tasks (local state — already persisted via AI route) ──────────────────────

  const addTasks = (newTasks: Task[]) => setTasks((prev) => [...prev, ...newTasks]);

  const updateTask = (id: string, taskUpdate: Partial<Task>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...taskUpdate } : t)));

  const deleteTask = (id: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  const updateTaskStatus = (id: string, status: Task['status']) =>
    setTasks((prev) =>
      prev.map((t) => t.id === id ? { ...t, status, completedAt: status === 'completed' ? new Date() : undefined } : t)
    );

  // ── Domains ───────────────────────────────────────────────────────────────────

  const addDomain = async (domain: Omit<Domain, 'id'>) => {
    const res = await domainsAPI.add({ name: domain.name, category: domain.category, is_custom: domain.isCustom });
    setDomains((prev) => [...prev, mapDomain(res)]);
  };

  const updateDomain = async (id: string, domainUpdate: Partial<Domain>) => {
    const res = await domainsAPI.update(id, domainUpdate);
    setDomains((prev) => prev.map((d) => (d.id === id ? mapDomain(res) : d)));
  };

  const deleteDomain = async (id: string) => {
    await domainsAPI.remove(id);
    setDomains((prev) => prev.filter((d) => d.id !== id));
  };

  // ── Skills ────────────────────────────────────────────────────────────────────

  const addSkill = async (skill: Omit<Skill, 'id'>) => {
    const res = await skillsAPI.add({ name: skill.name, domain: skill.domain, proficiency: skill.proficiency, technologies: skill.technologies });
    setSkills((prev) => [...prev, mapSkill(res)]);
  };

  const updateSkill = async (id: string, skillUpdate: Partial<Skill>) => {
    const res = await skillsAPI.update(id, skillUpdate);
    setSkills((prev) => prev.map((s) => (s.id === id ? mapSkill(res) : s)));
  };

  const deleteSkill = async (id: string) => {
    await skillsAPI.remove(id);
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  // ── Certificates ──────────────────────────────────────────────────────────────

  const addCertificate = async (certificate: Omit<Certificate, 'id'>) => {
    const res = await certificatesAPI.add(certificate);
    setCertificates((prev) => [...prev, mapCert(res)]);
  };

  const updateCertificate = async (id: string, certUpdate: Partial<Certificate>) => {
    const res = await certificatesAPI.update(id, certUpdate);
    setCertificates((prev) => prev.map((c) => (c.id === id ? mapCert(res) : c)));
  };

  const deleteCertificate = async (id: string) => {
    await certificatesAPI.remove(id);
    setCertificates((prev) => prev.filter((c) => c.id !== id));
  };

  // ── Achievements ──────────────────────────────────────────────────────────────

  const addAchievement = async (achievement: Omit<Achievement, 'id'>) => {
    const res = await achievementsAPI.add(achievement);
    setAchievements((prev) => [...prev, mapAchievement(res)]);
  };

  const updateAchievement = async (id: string, achievementUpdate: Partial<Achievement>) => {
    const res = await achievementsAPI.update(id, achievementUpdate);
    setAchievements((prev) => prev.map((a) => (a.id === id ? mapAchievement(res) : a)));
  };

  const deleteAchievement = async (id: string) => {
    await achievementsAPI.remove(id);
    setAchievements((prev) => prev.filter((a) => a.id !== id));
  };

  // ── Social Links ──────────────────────────────────────────────────────────────

  const addSocialLink = async (link: Omit<SocialLink, 'id'>) => {
    const res = await socialAPI.add(link);
    setSocialLinks((prev) => [...prev, mapSocialLink(res)]);
  };

  const updateSocialLink = async (id: string, linkUpdate: Partial<SocialLink>) => {
    const res = await socialAPI.update(id, linkUpdate);
    setSocialLinks((prev) => prev.map((l) => (l.id === id ? mapSocialLink(res) : l)));
  };

  const deleteSocialLink = async (id: string) => {
    await socialAPI.remove(id);
    setSocialLinks((prev) => prev.filter((l) => l.id !== id));
  };

  // ── Skill Documents (local only — no backend endpoint) ────────────────────────

  const addSkillDocument = (skillId: string, document: Omit<SkillDocument, 'id'>) => {
    const newDoc: SkillDocument = { ...document, id: Date.now().toString() };
    setSkills((prev) =>
      prev.map((s) => s.id === skillId ? { ...s, documents: [...(s.documents || []), newDoc] } : s)
    );
  };

  const deleteSkillDocument = (skillId: string, documentId: string) => {
    setSkills((prev) =>
      prev.map((s) => s.id === skillId ? { ...s, documents: s.documents?.filter((d) => d.id !== documentId) } : s)
    );
  };

  // ── Custom Templates (local only) ─────────────────────────────────────────────

  const saveCustomTemplate = (template: CustomTemplateSettings) => setCustomTemplate(template);

  // ── Projects ──────────────────────────────────────────────────────────────────

  const addProject = async (project: Omit<Project, 'id' | 'createdAt'>) => {
    const res = await projectsAPI.create(project);
    setProjects((prev) => [...prev, mapProject(res)]);
  };

  const updateProject = async (id: string, projectUpdate: Partial<Project>) => {
    const res = await projectsAPI.update(id, projectUpdate);
    setProjects((prev) => prev.map((p) => (p.id === id ? mapProject(res) : p)));
  };

  const deleteProject = async (id: string) => {
    await projectsAPI.remove(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const updateProjectStatus = async (id: string, status: Project['status']) => {
    const res = await projectsAPI.update(id, { status });
    setProjects((prev) => prev.map((p) => (p.id === id ? mapProject(res) : p)));
  };

  const toggleMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, milestones: p.milestones.map((m) => m.id === milestoneId ? { ...m, completed: !m.completed } : m) }
          : p
      )
    );
  };

  // ── Test Submission ───────────────────────────────────────────────────────────

  const submitTest = (taskId: string, answers: number[]): TestResult => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !task.testQuestions) {
      return { score: 0, totalQuestions: 0, passed: false, completedAt: new Date() };
    }
    let correctCount = 0;
    task.testQuestions.forEach((q, i) => { if (answers[i] === q.correctAnswer) correctCount++; });
    const result: TestResult = { score: correctCount, totalQuestions: task.testQuestions.length, passed: (correctCount / task.testQuestions.length) >= 0.7, completedAt: new Date() };
    setTasks((prev) =>
      prev.map((t) => t.id === taskId ? { ...t, testResult: result, status: result.passed ? 'completed' : 'in-progress', completedAt: result.passed ? new Date() : undefined } : t)
    );
    return result;
  };

  return (
    <AppContext.Provider
      value={{
        user, tasks, domains, skills, certificates, achievements, socialLinks,
        projects, isAuthenticated, isLoading, authError,
        login, signup, logout, updateUser,
        addTasks, updateTask, deleteTask, updateTaskStatus,
        addDomain, updateDomain, deleteDomain,
        addSkill, updateSkill, deleteSkill,
        addCertificate, updateCertificate, deleteCertificate,
        addAchievement, updateAchievement, deleteAchievement,
        addSocialLink, updateSocialLink, deleteSocialLink,
        addSkillDocument, deleteSkillDocument,
        customTemplate, saveCustomTemplate,
        submitTest,
        addProject, updateProject, deleteProject, updateProjectStatus, toggleMilestone,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) throw new Error('useApp must be used within AppProvider');
  return context;
}