import { createContext, useContext, useState, ReactNode } from 'react';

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
  fontSize: {
    heading: number;
    body: number;
  };
  colors: {
    primary: string;
    secondary: string;
    text: string;
  };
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

  // Auth
  login: (email: string, password: string) => void;
  signup: (user: User, password: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;

  // Tasks
  addTasks: (tasks: Task[]) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: Task['status']) => void;

  // Domains
  addDomain: (domain: Omit<Domain, 'id'>) => void;
  updateDomain: (id: string, domain: Partial<Domain>) => void;
  deleteDomain: (id: string) => void;

  // Skills
  addSkill: (skill: Omit<Skill, 'id'>) => void;
  updateSkill: (id: string, skill: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;

  // Certificates
  addCertificate: (certificate: Omit<Certificate, 'id'>) => void;
  updateCertificate: (id: string, certificate: Partial<Certificate>) => void;
  deleteCertificate: (id: string) => void;

  // Achievements
  addAchievement: (achievement: Omit<Achievement, 'id'>) => void;
  updateAchievement: (id: string, achievement: Partial<Achievement>) => void;
  deleteAchievement: (id: string) => void;

  // Social Links
  addSocialLink: (link: Omit<SocialLink, 'id'>) => void;
  updateSocialLink: (id: string, link: Partial<SocialLink>) => void;
  deleteSocialLink: (id: string) => void;

  // Skill Documents
  addSkillDocument: (skillId: string, document: Omit<SkillDocument, 'id'>) => void;
  deleteSkillDocument: (skillId: string, documentId: string) => void;

  // Custom Templates
  customTemplate: CustomTemplateSettings | null;
  saveCustomTemplate: (template: CustomTemplateSettings) => void;

  // Task Tests
  submitTest: (taskId: string, answers: number[]) => TestResult;

  // Projects
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  updateProjectStatus: (id: string, status: Project['status']) => void;
  toggleMilestone: (projectId: string, milestoneId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [customTemplate, setCustomTemplate] = useState<CustomTemplateSettings | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);

  // Auth
  const login = (email: string, password: string) => {
    setUser({
      name: 'Demo User',
      email,
      branch: 'Computer Science Engineering',
      year: '3rd Year',
    });
    setIsAuthenticated(true);
  };

  const signup = (newUser: User, password: string) => {
    setUser(newUser);
    setIsAuthenticated(true);
  };

  const logout = () => {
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

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Tasks
  const addTasks = (newTasks: Task[]) => {
    setTasks((prev) => [...prev, ...newTasks]);
  };

  const updateTask = (id: string, taskUpdate: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, ...taskUpdate } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const updateTaskStatus = (id: string, status: Task['status']) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status,
              completedAt: status === 'completed' ? new Date() : undefined,
            }
          : task
      )
    );
  };

  // Domains
  const addDomain = (domain: Omit<Domain, 'id'>) => {
    const newDomain: Domain = {
      ...domain,
      id: Date.now().toString(),
    };
    setDomains((prev) => [...prev, newDomain]);
  };

  const updateDomain = (id: string, domainUpdate: Partial<Domain>) => {
    setDomains((prev) =>
      prev.map((domain) =>
        domain.id === id ? { ...domain, ...domainUpdate } : domain
      )
    );
  };

  const deleteDomain = (id: string) => {
    setDomains((prev) => prev.filter((domain) => domain.id !== id));
  };

  // Skills
  const addSkill = (skill: Omit<Skill, 'id'>) => {
    const newSkill: Skill = {
      ...skill,
      id: Date.now().toString(),
    };
    setSkills((prev) => [...prev, newSkill]);
  };

  const updateSkill = (id: string, skillUpdate: Partial<Skill>) => {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === id ? { ...skill, ...skillUpdate } : skill
      )
    );
  };

  const deleteSkill = (id: string) => {
    setSkills((prev) => prev.filter((skill) => skill.id !== id));
  };

  // Certificates
  const addCertificate = (certificate: Omit<Certificate, 'id'>) => {
    const newCertificate: Certificate = {
      ...certificate,
      id: Date.now().toString(),
    };
    setCertificates((prev) => [...prev, newCertificate]);
  };

  const updateCertificate = (id: string, certificateUpdate: Partial<Certificate>) => {
    setCertificates((prev) =>
      prev.map((cert) =>
        cert.id === id ? { ...cert, ...certificateUpdate } : cert
      )
    );
  };

  const deleteCertificate = (id: string) => {
    setCertificates((prev) => prev.filter((cert) => cert.id !== id));
  };

  // Achievements
  const addAchievement = (achievement: Omit<Achievement, 'id'>) => {
    const newAchievement: Achievement = {
      ...achievement,
      id: Date.now().toString(),
    };
    setAchievements((prev) => [...prev, newAchievement]);
  };

  const updateAchievement = (id: string, achievementUpdate: Partial<Achievement>) => {
    setAchievements((prev) =>
      prev.map((ach) =>
        ach.id === id ? { ...ach, ...achievementUpdate } : ach
      )
    );
  };

  const deleteAchievement = (id: string) => {
    setAchievements((prev) => prev.filter((ach) => ach.id !== id));
  };

  // Social Links
  const addSocialLink = (link: Omit<SocialLink, 'id'>) => {
    const newLink: SocialLink = {
      ...link,
      id: Date.now().toString(),
    };
    setSocialLinks((prev) => [...prev, newLink]);
  };

  const updateSocialLink = (id: string, linkUpdate: Partial<SocialLink>) => {
    setSocialLinks((prev) =>
      prev.map((link) =>
        link.id === id ? { ...link, ...linkUpdate } : link
      )
    );
  };

  const deleteSocialLink = (id: string) => {
    setSocialLinks((prev) => prev.filter((link) => link.id !== id));
  };

  // Skill Documents
  const addSkillDocument = (skillId: string, document: Omit<SkillDocument, 'id'>) => {
    const newDocument: SkillDocument = {
      ...document,
      id: Date.now().toString(),
    };
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? { ...skill, documents: [...(skill.documents || []), newDocument] }
          : skill
      )
    );
  };

  const deleteSkillDocument = (skillId: string, documentId: string) => {
    setSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId
          ? { ...skill, documents: skill.documents?.filter((doc) => doc.id !== documentId) }
          : skill
      )
    );
  };

  // Custom Templates
  const saveCustomTemplate = (template: CustomTemplateSettings) => {
    setCustomTemplate(template);
  };

  // Projects
  const addProject = (project: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setProjects((prev) => [...prev, newProject]);
  };

  const updateProject = (id: string, projectUpdate: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...projectUpdate } : p))
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const updateProjectStatus = (id: string, status: Project['status']) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status, completedAt: status === 'completed' ? new Date() : undefined }
          : p
      )
    );
  };

  const toggleMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      )
    );
  };

  const submitTest = (taskId: string, answers: number[]): TestResult => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !task.testQuestions) {
      return { score: 0, totalQuestions: 0, passed: false, completedAt: new Date() };
    }

    let correctCount = 0;
    task.testQuestions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctCount++;
      }
    });

    const score = correctCount;
    const totalQuestions = task.testQuestions.length;
    const passed = (correctCount / totalQuestions) >= 0.7; // 70% pass rate

    const testResult: TestResult = {
      score,
      totalQuestions,
      passed,
      completedAt: new Date(),
    };

    // Update task with test result
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, testResult, status: passed ? 'completed' : 'in-progress', completedAt: passed ? new Date() : undefined }
          : t
      )
    );

    return testResult;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        tasks,
        domains,
        skills,
        certificates,
        achievements,
        socialLinks,
        projects,
        isAuthenticated,
        login,
        signup,
        logout,
        updateUser,
        addTasks,
        updateTask,
        deleteTask,
        updateTaskStatus,
        addDomain,
        updateDomain,
        deleteDomain,
        addSkill,
        updateSkill,
        deleteSkill,
        addCertificate,
        updateCertificate,
        deleteCertificate,
        addAchievement,
        updateAchievement,
        deleteAchievement,
        addSocialLink,
        updateSocialLink,
        deleteSocialLink,
        addSkillDocument,
        deleteSkillDocument,
        customTemplate,
        saveCustomTemplate,
        submitTest,
        projects,
        addProject,
        updateProject,
        deleteProject,
        updateProjectStatus,
        toggleMilestone,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
