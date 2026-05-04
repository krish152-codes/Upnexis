import { useState } from 'react';
import {
  FolderGit2, Plus, Github, ExternalLink, Trash2, Edit, CheckCircle2,
  Circle, Sparkles, Trophy, Rocket, Target, Code2, BookOpen, FlaskConical,
  ChevronDown, ChevronUp, X, Save,
} from 'lucide-react';
import { useApp, Project } from '../context/AppContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Toast } from '../components/Toast';

// Career goal → level → project template
const PROJECT_TEMPLATES: Record<string, Record<string, { title: string; description: string; techStack: string[]; outcomes: string[]; milestones: string[] }>> = {
  'Data Scientist': {
    beginner: {
      title: 'Student Marks Dataset Analysis',
      description: 'Analyze a real student marks dataset to find patterns, correlations, and insights. Clean raw data, create visualizations, and generate a report with actionable findings.',
      techStack: ['Python', 'Pandas', 'Matplotlib', 'Jupyter Notebook'],
      outcomes: ['EDA Report', 'Visualization Dashboard', 'Written Insights'],
      milestones: ['Load & clean dataset', 'Exploratory Data Analysis', 'Build visualizations', 'Write findings report'],
    },
    intermediate: {
      title: 'Student Performance ML Prediction Model',
      description: 'Build a machine learning model that predicts student performance based on study habits, attendance, and prior scores. Train, evaluate, and optimize multiple algorithms.',
      techStack: ['Python', 'Scikit-learn', 'Pandas', 'Seaborn', 'NumPy'],
      outcomes: ['Trained ML Model', 'Accuracy Report', 'Feature Importance Analysis'],
      milestones: ['Data preprocessing & feature engineering', 'Train baseline model', 'Hyperparameter tuning', 'Evaluation & comparison'],
    },
    advanced: {
      title: 'End-to-End Data Science Dashboard',
      description: 'Create a full data science project with an interactive dashboard that ingests data, runs ML predictions, and displays results — deployable as a web app.',
      techStack: ['Python', 'Streamlit', 'Scikit-learn', 'Plotly', 'FastAPI'],
      outcomes: ['Deployed Web App', 'Live Dashboard', 'GitHub Repository', 'Project Writeup'],
      milestones: ['Data pipeline setup', 'ML model integration', 'Dashboard UI', 'Deploy to Streamlit Cloud'],
    },
  },
  'Web Developer': {
    beginner: {
      title: 'Personal Portfolio Website',
      description: 'Build a responsive personal portfolio website showcasing your skills, projects, and contact information. Focus on clean design and accessibility.',
      techStack: ['HTML', 'CSS', 'JavaScript'],
      outcomes: ['Live Website', 'Responsive Design', 'Contact Form'],
      milestones: ['Design wireframes', 'Build HTML structure', 'Style with CSS', 'Add JS interactivity', 'Deploy online'],
    },
    intermediate: {
      title: 'Full-Stack Task Management App',
      description: 'Build a complete task management application with user authentication, CRUD operations, and a clean UI — similar to Trello or Notion.',
      techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
      outcomes: ['Working Web App', 'User Auth', 'Deployed Project', 'GitHub Repo'],
      milestones: ['Backend API setup', 'Frontend UI', 'Auth integration', 'Deploy to Vercel/Railway'],
    },
    advanced: {
      title: 'SaaS Micro-Platform with Payments',
      description: 'Build a production-ready SaaS application with subscription payments, dashboards, and multi-tenancy. Focus on scalability and clean architecture.',
      techStack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Stripe'],
      outcomes: ['Live SaaS App', 'Stripe Integration', 'Admin Dashboard', 'Documentation'],
      milestones: ['Architecture design', 'Auth & DB schema', 'Core features', 'Payment integration', 'Deploy & monitor'],
    },
  },
  'Mobile Developer': {
    beginner: {
      title: 'Weather App with Live API',
      description: 'Build a mobile weather app that fetches live data from a public API and shows current conditions and forecasts for any city.',
      techStack: ['React Native', 'Expo', 'REST API', 'AsyncStorage'],
      outcomes: ['Working Mobile App', 'API Integration', 'Clean UI'],
      milestones: ['Project setup', 'API integration', 'UI design', 'Location detection', 'Test on device'],
    },
    intermediate: {
      title: 'Social Media Clone (Core Features)',
      description: 'Recreate core features of a social media app — posts, likes, comments, and user profiles — with real-time data.',
      techStack: ['React Native', 'Firebase', 'Expo', 'Redux'],
      outcomes: ['Functional App', 'Firebase Backend', 'Real-time Updates'],
      milestones: ['Auth flow', 'Feed & posts', 'Comments & likes', 'User profiles', 'Deploy to TestFlight'],
    },
    advanced: {
      title: 'Cross-Platform E-Commerce App',
      description: 'Build a full e-commerce mobile app with product listing, cart, payments, and order tracking — published to app stores.',
      techStack: ['Flutter', 'Dart', 'Firebase', 'Stripe SDK'],
      outcomes: ['Published App', 'Payment Integration', 'Order Management', 'Play Store / App Store listing'],
      milestones: ['Product & cart UI', 'Backend & auth', 'Payment flow', 'Order tracking', 'App store submission'],
    },
  },
  'Biotech / Bioinformatics': {
    beginner: {
      title: 'Gene Expression Research Report',
      description: 'Study and analyze publicly available gene expression data from GEO database. Write a structured research report on differential expression patterns.',
      techStack: ['Python', 'R (optional)', 'GEO Database', 'PubMed'],
      outcomes: ['Research Report (PDF)', 'Data Visualizations', 'Bibliography'],
      milestones: ['Literature review', 'Access GEO dataset', 'Basic analysis', 'Write report'],
    },
    intermediate: {
      title: 'Biological Dataset Analysis Project',
      description: 'Perform statistical analysis on a biological dataset (genomics or proteomics). Identify significant patterns, run clustering, and visualize results.',
      techStack: ['Python', 'Biopython', 'Pandas', 'Seaborn', 'SciPy'],
      outcomes: ['Analysis Report', 'Visualizations', 'GitHub Repo'],
      milestones: ['Data acquisition & cleaning', 'Statistical analysis', 'Clustering & PCA', 'Results visualization', 'Final report'],
    },
    advanced: {
      title: 'Mini Research + Presentation Project',
      description: 'Design and execute a small-scale bioinformatics research project: propose a hypothesis, analyze data, draw conclusions, and present findings in a publication-style format.',
      techStack: ['Python', 'R', 'Biopython', 'BLAST', 'Jupyter'],
      outcomes: ['Research Paper Draft', 'Presentation Slides', 'Published GitHub Repo', 'Dataset + Code'],
      milestones: ['Hypothesis & literature review', 'Experimental design', 'Data collection & analysis', 'Interpretation', 'Write-up & presentation'],
    },
  },
  'AI / ML Engineer': {
    beginner: {
      title: 'Image Classifier with CNN',
      description: 'Build and train a Convolutional Neural Network to classify images from a standard dataset (CIFAR-10 or MNIST). Document your model architecture and results.',
      techStack: ['Python', 'TensorFlow', 'Keras', 'NumPy', 'Matplotlib'],
      outcomes: ['Trained Model', 'Accuracy Report', 'Jupyter Notebook'],
      milestones: ['Dataset loading & preprocessing', 'Model architecture', 'Training & tuning', 'Evaluation'],
    },
    intermediate: {
      title: 'NLP Sentiment Analysis API',
      description: 'Build a REST API that performs sentiment analysis on text using a pre-trained transformer model. Return structured JSON with sentiment scores.',
      techStack: ['Python', 'HuggingFace Transformers', 'FastAPI', 'Docker'],
      outcomes: ['Live API Endpoint', 'Swagger Docs', 'Docker Image'],
      milestones: ['Model selection & testing', 'API endpoints', 'Dockerize', 'Deploy & test'],
    },
    advanced: {
      title: 'Fine-Tuned LLM for Domain Q&A',
      description: 'Fine-tune a small LLM on domain-specific data and deploy it as a chatbot. Compare pre/post fine-tuning performance with benchmark metrics.',
      techStack: ['Python', 'PyTorch', 'HuggingFace', 'LoRA', 'Gradio'],
      outcomes: ['Fine-tuned Model', 'Benchmark Report', 'Live Demo App', 'GitHub Repo'],
      milestones: ['Dataset preparation', 'Fine-tuning with LoRA', 'Evaluation', 'Build Gradio UI', 'Deploy demo'],
    },
  },
};

const LEVEL_CONFIG = {
  beginner: { color: 'bg-gradient-to-r from-green-50 to-emerald-100 text-emerald-700 border border-emerald-200', icon: BookOpen, label: 'Beginner' },
  intermediate: { color: 'bg-gradient-to-r from-amber-50 to-yellow-100 text-amber-700 border border-amber-200', icon: Target, label: 'Intermediate' },
  advanced: { color: 'bg-gradient-to-r from-red-50 to-rose-100 text-rose-700 border border-rose-200', icon: Rocket, label: 'Advanced' },
};

const STATUS_CONFIG = {
  'not-started': 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 border border-gray-300',
  'in-progress': 'bg-gradient-to-r from-blue-50 to-indigo-100 text-indigo-700 border border-indigo-200',
  'completed': 'bg-gradient-to-r from-green-50 to-emerald-100 text-emerald-700 border border-emerald-200',
};

export function Projects() {
  const { projects, domains, skills, addProject, updateProject, deleteProject, updateProjectStatus, toggleMilestone } = useApp();
  const [showGenerator, setShowGenerator] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [editingLinks, setEditingLinks] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [filter, setFilter] = useState<'all' | Project['status']>('all');

  const [genForm, setGenForm] = useState({
    careerGoal: 'Data Scientist',
    level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
  });

  const [manualForm, setManualForm] = useState({
    title: '',
    description: '',
    level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    domain: domains.length > 0 ? domains[0].name : '',
    careerGoal: '',
    techStack: '',
    outcomes: '',
    milestones: '',
    githubUrl: '',
    liveUrl: '',
  });

  const [linkForm, setLinkForm] = useState({ githubUrl: '', liveUrl: '' });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGenerate = () => {
    const templates = PROJECT_TEMPLATES[genForm.careerGoal];
    if (!templates) {
      showToast('No template found for that goal. Try another!', 'error');
      return;
    }
    const tpl = templates[genForm.level];
    addProject({
      title: tpl.title,
      description: tpl.description,
      level: genForm.level,
      domain: genForm.careerGoal,
      careerGoal: genForm.careerGoal,
      status: 'not-started',
      techStack: tpl.techStack,
      outcomes: tpl.outcomes,
      milestones: tpl.milestones.map((m, i) => ({ id: `${Date.now()}-${i}`, title: m, completed: false })),
    });
    showToast(`🚀 Project generated for ${genForm.careerGoal} — ${genForm.level} level!`);
    setShowGenerator(false);
  };

  const handleManualAdd = () => {
    if (!manualForm.title.trim()) {
      showToast('Please enter a project title', 'error');
      return;
    }
    addProject({
      title: manualForm.title,
      description: manualForm.description,
      level: manualForm.level,
      domain: manualForm.domain || 'General',
      careerGoal: manualForm.careerGoal || 'General',
      status: 'not-started',
      techStack: manualForm.techStack.split(',').map(s => s.trim()).filter(Boolean),
      outcomes: manualForm.outcomes.split(',').map(s => s.trim()).filter(Boolean),
      milestones: manualForm.milestones.split('\n').filter(Boolean).map((m, i) => ({
        id: `${Date.now()}-${i}`,
        title: m.trim(),
        completed: false,
      })),
      githubUrl: manualForm.githubUrl || undefined,
      liveUrl: manualForm.liveUrl || undefined,
    });
    showToast('Project added successfully!');
    setShowManualForm(false);
    setManualForm({ title: '', description: '', level: 'beginner', domain: domains[0]?.name || '', careerGoal: '', techStack: '', outcomes: '', milestones: '', githubUrl: '', liveUrl: '' });
  };

  const handleSaveLinks = (projectId: string) => {
    updateProject(projectId, {
      githubUrl: linkForm.githubUrl || undefined,
      liveUrl: linkForm.liveUrl || undefined,
    });
    setEditingLinks(null);
    showToast('Links saved!');
  };

  const filteredProjects = filter === 'all' ? projects : projects.filter(p => p.status === filter);

  const stats = {
    total: projects.length,
    completed: projects.filter(p => p.status === 'completed').length,
    inProgress: projects.filter(p => p.status === 'in-progress').length,
    withGithub: projects.filter(p => p.githubUrl).length,
  };

  const careerGoals = Object.keys(PROJECT_TEMPLATES);

  if (projects.length === 0 && !showGenerator && !showManualForm) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <FolderGit2 className="w-8 h-8 text-primary" />
              Projects
            </h1>
            <p className="text-muted-foreground mt-2">Build proof of your skills with real-world projects</p>
          </div>

          <div className="animate-scaleIn">
            <EmptyState
              icon={<FolderGit2 className="w-24 h-24 animate-float" />}
              title="No projects yet"
              description="Start building real-world projects aligned with your career goals. Each project adds to your portfolio and proves your skills."
              actionLabel="Generate a Project"
              onAction={() => setShowGenerator(true)}
            />
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => setShowManualForm(true)}
              className="text-sm text-primary hover:underline"
            >
              Or add a project manually
            </button>
          </div>
        </div>

        {/* Generator Modal */}
        {showGenerator && renderGeneratorModal()}
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    );
  }

  function renderGeneratorModal() {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-scaleIn">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h3>Generate a Project</h3>
            </div>
            <button onClick={() => setShowGenerator(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Career Goal</label>
              <select
                value={genForm.careerGoal}
                onChange={e => setGenForm(prev => ({ ...prev, careerGoal: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {careerGoals.map(goal => (
                  <option key={goal} value={goal}>{goal}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Your Level</label>
              <div className="grid grid-cols-3 gap-2">
                {(['beginner', 'intermediate', 'advanced'] as const).map(level => {
                  const cfg = LEVEL_CONFIG[level];
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={level}
                      onClick={() => setGenForm(prev => ({ ...prev, level }))}
                      className={`p-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-1.5 ${
                        genForm.level === level
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 hover:border-indigo-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-xs font-medium capitalize">{level}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preview */}
            {PROJECT_TEMPLATES[genForm.careerGoal]?.[genForm.level] && (
              <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                <p className="text-xs text-indigo-500 font-semibold mb-1 uppercase tracking-wide">Preview</p>
                <p className="font-medium text-sm text-gray-800">{PROJECT_TEMPLATES[genForm.careerGoal][genForm.level].title}</p>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{PROJECT_TEMPLATES[genForm.careerGoal][genForm.level].description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {PROJECT_TEMPLATES[genForm.careerGoal][genForm.level].techStack.map(t => (
                    <span key={t} className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs">{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowGenerator(false)} className="flex-1">Cancel</Button>
            <Button onClick={handleGenerate} className="flex-1">
              <Sparkles className="w-4 h-4 mr-2" />
              Generate
            </Button>
          </div>
        </div>
      </div>
    );
  }

  function renderManualForm() {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-scaleIn max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <h3>Add Project Manually</h3>
            </div>
            <button onClick={() => setShowManualForm(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <Input
              label="Project Title *"
              value={manualForm.title}
              onChange={e => setManualForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. Student Marks Analysis"
            />
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={manualForm.description}
                onChange={e => setManualForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                placeholder="What is this project about?"
                className="w-full px-4 py-3 rounded-xl border border-border bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Level</label>
              <select
                value={manualForm.level}
                onChange={e => setManualForm(prev => ({ ...prev, level: e.target.value as any }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <Input
              label="Career Goal / Domain"
              value={manualForm.careerGoal}
              onChange={e => setManualForm(prev => ({ ...prev, careerGoal: e.target.value }))}
              placeholder="e.g. Data Scientist, Web Developer"
            />
            <Input
              label="Tech Stack (comma separated)"
              value={manualForm.techStack}
              onChange={e => setManualForm(prev => ({ ...prev, techStack: e.target.value }))}
              placeholder="Python, Pandas, Matplotlib"
            />
            <Input
              label="Expected Outcomes (comma separated)"
              value={manualForm.outcomes}
              onChange={e => setManualForm(prev => ({ ...prev, outcomes: e.target.value }))}
              placeholder="EDA Report, Visualizations"
            />
            <div>
              <label className="block text-sm font-medium mb-2">Milestones (one per line)</label>
              <textarea
                value={manualForm.milestones}
                onChange={e => setManualForm(prev => ({ ...prev, milestones: e.target.value }))}
                rows={4}
                placeholder={"Load dataset\nClean data\nBuild visualizations\nWrite report"}
                className="w-full px-4 py-3 rounded-xl border border-border bg-input-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>
            <Input
              label="GitHub URL (optional)"
              value={manualForm.githubUrl}
              onChange={e => setManualForm(prev => ({ ...prev, githubUrl: e.target.value }))}
              placeholder="https://github.com/you/project"
            />
            <Input
              label="Live Demo URL (optional)"
              value={manualForm.liveUrl}
              onChange={e => setManualForm(prev => ({ ...prev, liveUrl: e.target.value }))}
              placeholder="https://your-project.vercel.app"
            />
          </div>

          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowManualForm(false)} className="flex-1">Cancel</Button>
            <Button onClick={handleManualAdd} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Add Project
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-slideInFromLeft">
          <div>
            <h1 className="flex items-center gap-3">
              <FolderGit2 className="w-8 h-8 text-primary" />
              Projects
            </h1>
            <p className="text-muted-foreground mt-1">Build real-world projects → Build your portfolio</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowManualForm(true)}>
              <Plus className="w-4 h-4 mr-1.5" />
              Add Manually
            </Button>
            <Button size="sm" onClick={() => setShowGenerator(true)}>
              <Sparkles className="w-4 h-4 mr-1.5" />
              Generate Project
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, gradient: 'from-indigo-500 to-purple-600', icon: FolderGit2 },
            { label: 'Completed', value: stats.completed, gradient: 'from-green-500 to-emerald-600', icon: Trophy },
            { label: 'In Progress', value: stats.inProgress, gradient: 'from-amber-500 to-orange-600', icon: Rocket },
            { label: 'On GitHub', value: stats.withGithub, gradient: 'from-gray-600 to-gray-800', icon: Github },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card gradient hover key={stat.label} className="animate-fadeIn" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 bg-gradient-to-br ${stat.gradient} rounded-xl shadow-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className={`text-2xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>{stat.value}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Portfolio CTA Banner */}
        <div className="mb-6 p-5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white shadow-xl shadow-indigo-500/20 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">We're not just teaching skills — we're helping you build <em>proof</em> of skills.</p>
              <p className="text-sm text-indigo-100 mt-0.5">Add your GitHub links and live demos to build a portfolio employers can see.</p>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {(['all', 'not-started', 'in-progress', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 capitalize ${
                filter === f
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/30'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-200 hover:text-indigo-600'
              }`}
            >
              {f === 'all' ? `All (${projects.length})` : f.replace('-', ' ')}
            </button>
          ))}
        </div>

        {/* Projects List */}
        <div className="space-y-4">
          {filteredProjects.length === 0 ? (
            <Card gradient>
              <p className="text-center text-muted-foreground py-6">No projects match this filter.</p>
            </Card>
          ) : (
            filteredProjects.map((project, index) => {
              const isExpanded = expandedProject === project.id;
              const completedMilestones = project.milestones.filter(m => m.completed).length;
              const milestoneProgress = project.milestones.length > 0
                ? Math.round((completedMilestones / project.milestones.length) * 100)
                : 0;
              const LevelIcon = LEVEL_CONFIG[project.level].icon;

              return (
                <Card
                  gradient
                  key={project.id}
                  className="animate-fadeIn"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Project Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${LEVEL_CONFIG[project.level].color}`}>
                          <LevelIcon className="w-3 h-3" />
                          {LEVEL_CONFIG[project.level].label}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[project.status]}`}>
                          {project.status.replace('-', ' ')}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-100">
                          {project.careerGoal}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-gray-800 mb-1">{project.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600 hover:text-gray-900"
                          title="View on GitHub">
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-indigo-600"
                          title="View Live Demo">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors text-gray-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setExpandedProject(isExpanded ? null : project.id)}
                        className="p-2 hover:bg-indigo-50 rounded-xl transition-colors text-gray-500"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {project.milestones.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                        <span>{completedMilestones} / {project.milestones.length} milestones</span>
                        <span>{milestoneProgress}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                          style={{ width: `${milestoneProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Tech Stack chips */}
                  {project.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {project.techStack.map(tech => (
                        <span key={tech} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-xs font-medium">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="mt-6 space-y-5 border-t border-indigo-100/60 pt-5 animate-fadeIn">

                      {/* Milestones */}
                      {project.milestones.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Target className="w-4 h-4 text-indigo-500" />
                            Milestones
                          </h4>
                          <div className="space-y-2">
                            {project.milestones.map(milestone => (
                              <button
                                key={milestone.id}
                                onClick={() => toggleMilestone(project.id, milestone.id)}
                                className="flex items-center gap-3 w-full text-left p-3 rounded-xl hover:bg-indigo-50/50 transition-colors group"
                              >
                                {milestone.completed
                                  ? <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                                  : <Circle className="w-5 h-5 text-gray-300 group-hover:text-indigo-400 flex-shrink-0 transition-colors" />
                                }
                                <span className={`text-sm ${milestone.completed ? 'line-through text-muted-foreground' : 'text-gray-700'}`}>
                                  {milestone.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Expected Outcomes */}
                      {project.outcomes.length > 0 && (
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-amber-500" />
                            Expected Outcomes
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {project.outcomes.map(outcome => (
                              <span key={outcome} className="px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl text-sm">
                                ✓ {outcome}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* GitHub / Live Links */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <Github className="w-4 h-4 text-gray-600" />
                          Portfolio Links
                        </h4>
                        {editingLinks === project.id ? (
                          <div className="space-y-3">
                            <Input
                              label="GitHub Repository URL"
                              value={linkForm.githubUrl}
                              onChange={e => setLinkForm(prev => ({ ...prev, githubUrl: e.target.value }))}
                              placeholder="https://github.com/you/project"
                            />
                            <Input
                              label="Live Demo URL"
                              value={linkForm.liveUrl}
                              onChange={e => setLinkForm(prev => ({ ...prev, liveUrl: e.target.value }))}
                              placeholder="https://your-project.vercel.app"
                            />
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => handleSaveLinks(project.id)}>
                                <Save className="w-3.5 h-3.5 mr-1.5" />
                                Save
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => setEditingLinks(null)}>Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {project.githubUrl ? (
                              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-xl text-sm hover:bg-gray-700 transition-colors">
                                <Github className="w-4 h-4" />
                                GitHub Repo
                              </a>
                            ) : null}
                            {project.liveUrl ? (
                              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700 transition-colors">
                                <ExternalLink className="w-4 h-4" />
                                Live Demo
                              </a>
                            ) : null}
                            <button
                              onClick={() => {
                                setLinkForm({ githubUrl: project.githubUrl || '', liveUrl: project.liveUrl || '' });
                                setEditingLinks(project.id);
                              }}
                              className="inline-flex items-center gap-2 px-3 py-2 border border-dashed border-gray-300 text-gray-500 rounded-xl text-sm hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              {project.githubUrl || project.liveUrl ? 'Edit links' : 'Add GitHub / Live Demo'}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Status Controls */}
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                        <span className="text-sm text-muted-foreground self-center mr-1">Status:</span>
                        {(['not-started', 'in-progress', 'completed'] as const).map(s => (
                          <button
                            key={s}
                            onClick={() => updateProjectStatus(project.id, s)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all capitalize ${
                              project.status === s
                                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
                            }`}
                          >
                            {s.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      </div>

      {showGenerator && renderGeneratorModal()}
      {showManualForm && renderManualForm()}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
