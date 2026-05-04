import { useState } from 'react';
import { Plus, BookOpen, CheckSquare, Edit, Trash2, FileText, Award } from 'lucide-react';
import { useApp, Task } from '../context/AppContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Toast } from '../components/Toast';
import { TaskTestModal } from '../components/TaskTestModal';
import { generateTestQuestions } from '../utils/generateTestQuestions';

export function Tasks() {
  const { tasks, domains, skills, addTasks, updateTask, deleteTask, updateTaskStatus, submitTest } = useApp();
  const [showGenerator, setShowGenerator] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [filter, setFilter] = useState<'all' | Task['status']>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showTestModal, setShowTestModal] = useState(false);
  const [selectedTaskForTest, setSelectedTaskForTest] = useState<Task | null>(null);

  const [formData, setFormData] = useState({
    domain: domains.length > 0 ? domains[0].name : '',
    skillLevel: 'intermediate',
    goalType: 'learning' as 'learning' | 'job' | 'research',
    skillsRequired: [] as string[],
  });

  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    outcome: '',
    notes: '',
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (domains.length === 0) {
      showToast('Please add at least one domain first!', 'error');
      return;
    }

    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 2500));

    const selectedSkills = formData.skillsRequired.length > 0
      ? formData.skillsRequired
      : skills.filter(s => s.domain === formData.domain).slice(0, 3).map(s => s.name);

    const technologies = skills
      .filter(s => formData.skillsRequired.includes(s.name))
      .flatMap(s => s.technologies)
      .slice(0, 5);

    const taskTemplates = {
      learning: [
        {
          title: `Master Core Concepts in ${formData.domain}`,
          description: `Study and understand the fundamental principles of ${formData.domain}. Create comprehensive notes and practical examples.`,
          difficulty: 'easy' as const,
          estimatedTime: '2-3 weeks',
        },
        {
          title: `Build a ${formData.domain} Portfolio Project`,
          description: `Develop a complete project that showcases your understanding of ${formData.domain}. Include documentation and testing.`,
          difficulty: 'medium' as const,
          estimatedTime: '4-6 weeks',
        },
        {
          title: `Advanced ${formData.domain} Implementation`,
          description: `Implement advanced techniques and best practices in ${formData.domain}. Focus on optimization and scalability.`,
          difficulty: 'hard' as const,
          estimatedTime: '6-8 weeks',
        },
      ],
      job: [
        {
          title: `${formData.domain} Interview Preparation`,
          description: `Prepare for technical interviews by solving common ${formData.domain} problems. Practice coding challenges and system design.`,
          difficulty: 'medium' as const,
          estimatedTime: '3-4 weeks',
        },
        {
          title: `Build Production-Ready ${formData.domain} Application`,
          description: `Create a deployable application using ${formData.domain} that demonstrates industry-standard practices and patterns.`,
          difficulty: 'hard' as const,
          estimatedTime: '6-8 weeks',
        },
        {
          title: `Contribute to Open Source in ${formData.domain}`,
          description: `Find and contribute to open-source projects related to ${formData.domain}. Build your public portfolio and community presence.`,
          difficulty: 'medium' as const,
          estimatedTime: '4-5 weeks',
        },
      ],
      research: [
        {
          title: `Literature Review on ${formData.domain}`,
          description: `Conduct a comprehensive review of recent research and developments in ${formData.domain}. Document findings and insights.`,
          difficulty: 'medium' as const,
          estimatedTime: '4-5 weeks',
        },
        {
          title: `Experimental Study in ${formData.domain}`,
          description: `Design and conduct experiments to explore specific aspects of ${formData.domain}. Analyze results and draw conclusions.`,
          difficulty: 'hard' as const,
          estimatedTime: '8-10 weeks',
        },
        {
          title: `Write Research Paper on ${formData.domain}`,
          description: `Author a comprehensive research paper presenting original findings or novel approaches in ${formData.domain}.`,
          difficulty: 'hard' as const,
          estimatedTime: '10-12 weeks',
        },
      ],
    };

    const templates = taskTemplates[formData.goalType];
    const newTasks: Task[] = templates.map((template, index) => {
      const testQuestions = generateTestQuestions(formData.domain, selectedSkills, template.difficulty);
      return {
        id: Date.now().toString() + '-' + index,
        title: template.title,
        description: template.description,
        difficulty: template.difficulty,
        status: 'not-started' as const,
        domain: formData.domain,
        skills: selectedSkills,
        technologies: technologies,
        outcome: `Completed ${template.title.toLowerCase()} with practical deliverables`,
        estimatedTime: template.estimatedTime,
        goalType: formData.goalType,
        createdAt: new Date(),
        hasTest: true,
        testQuestions: testQuestions,
      };
    });

    addTasks(newTasks);
    setIsGenerating(false);
    setShowGenerator(false);
    setFormData({
      domain: domains.length > 0 ? domains[0].name : '',
      skillLevel: 'intermediate',
      goalType: 'learning',
      skillsRequired: [],
    });
    showToast(`${newTasks.length} tasks generated successfully!`);
  };

  const handleEdit = (task: Task) => {
    setEditFormData({
      title: task.title,
      description: task.description,
      outcome: task.outcome,
      notes: task.notes || '',
    });
    setEditingTaskId(task.id);
    setShowEditForm(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTaskId) {
      updateTask(editingTaskId, editFormData);
      showToast('Task updated successfully!');
      setShowEditForm(false);
      setEditingTaskId(null);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
      showToast('Task deleted successfully!');
    }
  };

  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    updateTaskStatus(taskId, newStatus);
    showToast('Task status updated!');
  };

  const handleTakeTest = (task: Task) => {
    setSelectedTaskForTest(task);
    setShowTestModal(true);
  };

  const handleTestSubmit = (answers: number[]) => {
    if (selectedTaskForTest) {
      const result = submitTest(selectedTaskForTest.id, answers);
      if (result.passed) {
        showToast('Congratulations! Test passed and task completed!', 'success');
      } else {
        showToast('Test not passed. You need 70% to complete this task.', 'info');
      }
    }
  };

  const handleTestClose = () => {
    setShowTestModal(false);
    setSelectedTaskForTest(null);
  };

  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  if (domains.length === 0) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <CheckSquare className="w-8 h-8 text-primary" />
              Tasks
            </h1>
            <p className="text-muted-foreground mt-2">AI-powered task generation</p>
          </div>

          <Card gradient className="text-center py-12">
            <BookOpen className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
            <h3 className="mb-2">Add Domains First</h3>
            <p className="text-muted-foreground mb-6">
              You need to add at least one domain before generating tasks.
            </p>
            <Button variant="gradient" onClick={() => window.location.href = '/domains'}>
              Go to Domains
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (tasks.length === 0 && !showGenerator) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-primary" />
              Tasks
            </h1>
            <p className="text-muted-foreground mt-2">Generate and manage your learning tasks</p>
          </div>

          <div className="animate-scaleIn">
            <EmptyState
              icon={<BookOpen className="w-24 h-24 animate-float" />}
              title="No tasks yet"
              description="Generate AI-powered tasks tailored to your domains and goals. Start building real-world skills today."
              actionLabel="Generate Tasks"
              onAction={() => setShowGenerator(true)}
            />
          </div>
        </div>
      </div>
    );
  }

  const domainSkills = skills.filter(s => s.domain === formData.domain);

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-slideInFromLeft">
          <div>
            <h1 className="flex items-center gap-3">
              <CheckSquare className="w-8 h-8 text-primary" />
              Tasks
            </h1>
            <p className="text-muted-foreground mt-2">AI-powered task generation and management</p>
          </div>
          <Button onClick={() => setShowGenerator(!showGenerator)} variant="gradient">
            <Plus className="w-5 h-5 mr-2" />
            {showGenerator ? 'Cancel' : 'Generate Tasks'}
          </Button>
        </div>

        {showGenerator && (
          <Card gradient className="mb-8 animate-scaleIn">
            <h3 className="mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Generate AI Tasks
            </h3>
            <form onSubmit={handleGenerate} className="space-y-5">
              <Select
                label="Domain"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value, skillsRequired: [] })}
                options={domains.map((d) => ({ value: d.name, label: d.name }))}
              />

              <Select
                label="Goal Type"
                value={formData.goalType}
                onChange={(e) => setFormData({ ...formData, goalType: e.target.value as any })}
                options={[
                  { value: 'learning', label: 'Learning & Practice' },
                  { value: 'job', label: 'Job Preparation' },
                  { value: 'research', label: 'Research & Innovation' },
                ]}
              />

              <Select
                label="Difficulty Level"
                value={formData.skillLevel}
                onChange={(e) => setFormData({ ...formData, skillLevel: e.target.value })}
                options={[
                  { value: 'beginner', label: 'Beginner' },
                  { value: 'intermediate', label: 'Intermediate' },
                  { value: 'advanced', label: 'Advanced' },
                ]}
              />

              {domainSkills.length > 0 && (
                <div>
                  <label className="block mb-2 text-foreground font-medium">
                    Focus Skills (Optional)
                  </label>
                  <div className="border-2 border-border rounded-xl p-4 bg-secondary max-h-48 overflow-y-auto">
                    <div className="flex flex-wrap gap-2">
                      {domainSkills.map((skill) => (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              skillsRequired: prev.skillsRequired.includes(skill.name)
                                ? prev.skillsRequired.filter(s => s !== skill.name)
                                : [...prev.skillsRequired, skill.name]
                            }));
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs border-2 transition-all ${
                            formData.skillsRequired.includes(skill.name)
                              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-600'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-300'
                          }`}
                        >
                          {skill.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="gradient" isLoading={isGenerating}>
                  {isGenerating ? 'Generating...' : 'Generate Tasks'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowGenerator(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {showEditForm && editingTaskId && (
          <Card gradient className="mb-8 animate-scaleIn">
            <h3 className="mb-6 flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Task
            </h3>
            <form onSubmit={handleEditSubmit} className="space-y-5">
              <Input
                label="Title"
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                required
              />

              <div className="group">
                <label className="block mb-2 text-foreground font-medium">Description</label>
                <textarea
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-4 py-3.5 rounded-xl bg-input-background border-2 border-border focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 shadow-sm hover:shadow-md"
                />
              </div>

              <Input
                label="Expected Outcome"
                value={editFormData.outcome}
                onChange={(e) => setEditFormData({ ...editFormData, outcome: e.target.value })}
                required
              />

              <div className="group">
                <label className="block mb-2 text-foreground font-medium">Notes (Optional)</label>
                <textarea
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  rows={3}
                  placeholder="Add any notes or additional information..."
                  className="w-full px-4 py-3.5 rounded-xl bg-input-background border-2 border-border focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 shadow-sm hover:shadow-md"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="gradient">
                  Update Task
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowEditForm(false);
                    setEditingTaskId(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {tasks.length > 0 && (
          <>
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 animate-slideInFromLeft">
              {[
                { value: 'all', label: 'All Tasks' },
                { value: 'not-started', label: 'Not Started' },
                { value: 'in-progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilter(item.value as any)}
                  className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-all duration-300 transform hover:scale-105 shadow-sm ${
                    filter === item.value
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                      : 'bg-white text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 border border-indigo-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredTasks.map((task, index) => (
                <Card key={task.id} gradient hover className="animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <h3 className="flex-1">{task.title}</h3>
                    <Badge variant={task.difficulty}>{task.difficulty}</Badge>
                  </div>

                  <p className="text-muted-foreground mb-5 leading-relaxed">{task.description}</p>

                  <div className="space-y-3 mb-5">
                    <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                      <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wide">Domain</p>
                      <p className="text-sm font-medium">{task.domain}</p>
                    </div>

                    {task.skills && task.skills.length > 0 && (
                      <div className="p-3 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100">
                        <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Skills</p>
                        <div className="flex flex-wrap gap-1.5">
                          {task.skills.map((skill) => (
                            <span key={skill} className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {task.estimatedTime && (
                      <div className="p-3 bg-gradient-to-br from-white to-yellow-50/30 rounded-xl border border-yellow-100">
                        <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Estimated Time</p>
                        <p className="text-sm font-medium">{task.estimatedTime}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mb-5">
                    <Badge variant={task.status}>{task.status.replace('-', ' ')}</Badge>
                    {task.goalType && (
                      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
                        {task.goalType}
                      </span>
                    )}
                    {task.hasTest && (
                      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Test Required
                      </span>
                    )}
                  </div>

                  {task.testResult && (
                    <div className={`p-3 rounded-xl border mb-5 ${
                      task.testResult.passed
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Test Result</p>
                      <p className={`text-sm font-medium ${
                        task.testResult.passed ? 'text-green-700' : 'text-red-700'
                      }`}>
                        Score: {task.testResult.score}/{task.testResult.totalQuestions} ({Math.round((task.testResult.score / task.testResult.totalQuestions) * 100)}%)
                        {task.testResult.passed ? ' - Passed ✓' : ' - Not Passed'}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-4 border-t border-indigo-100">
                    {task.status === 'not-started' && (
                      <>
                        <Button
                          variant="gradient"
                          className="flex-1"
                          onClick={() => handleStatusChange(task.id, 'in-progress')}
                        >
                          Start Task
                        </Button>
                        <Button variant="ghost" onClick={() => handleEdit(task)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(task.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {task.status === 'in-progress' && (
                      <>
                        {task.hasTest && !task.testResult ? (
                          <Button
                            variant="gradient"
                            className="flex-1"
                            onClick={() => handleTakeTest(task)}
                          >
                            <Award className="w-4 h-4 mr-2" />
                            Take Test
                          </Button>
                        ) : (
                          <Button
                            variant="gradient"
                            className="flex-1"
                            onClick={() => handleStatusChange(task.id, 'completed')}
                          >
                            Mark Complete
                          </Button>
                        )}
                        <Button variant="ghost" onClick={() => handleEdit(task)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => handleStatusChange(task.id, 'not-started')}
                        >
                          Reset
                        </Button>
                      </>
                    )}
                    {task.status === 'completed' && (
                      <>
                        <Button
                          variant="ghost"
                          className="flex-1"
                          onClick={() => handleStatusChange(task.id, 'in-progress')}
                        >
                          Reopen
                        </Button>
                        <Button variant="ghost" onClick={() => handleEdit(task)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(task.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            {filteredTasks.length === 0 && (
              <EmptyState
                icon={<BookOpen className="w-16 h-16" />}
                title={`No ${filter.replace('-', ' ')} tasks`}
                description="Try selecting a different filter or generate new tasks."
              />
            )}
          </>
        )}

        {showTestModal && selectedTaskForTest && selectedTaskForTest.testQuestions && (
          <TaskTestModal
            taskTitle={selectedTaskForTest.title}
            questions={selectedTaskForTest.testQuestions}
            onSubmit={handleTestSubmit}
            onClose={handleTestClose}
            testResult={selectedTaskForTest.testResult}
          />
        )}
      </div>
    </div>
  );
}
