import { useNavigate } from 'react-router';
import { Rocket, CheckSquare, Clock, Trophy, FolderGit2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { Badge } from '../components/Badge';

export function Dashboard() {
  const navigate = useNavigate();
  const { tasks, projects } = useApp();

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    notStarted: tasks.filter((t) => t.status === 'not-started').length,
  };

  const recentTasks = tasks.slice(-5).reverse();

  if (tasks.length === 0) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <Rocket className="w-8 h-8 text-primary" />
              Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">Welcome to your learning journey</p>
          </div>

          <div className="animate-scaleIn">
            <EmptyState
              icon={<Rocket className="w-24 h-24 animate-float" />}
              title="You haven't started yet"
              description="Generate tasks from your subjects to begin your journey and turn learning into real-world skills."
              actionLabel="Generate Tasks"
              onAction={() => navigate('/tasks')}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 animate-slideInFromLeft">
          <h1 className="flex items-center gap-3">
            <Rocket className="w-8 h-8 text-primary" />
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">Track your progress and achievements</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card gradient hover className="animate-fadeIn" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/30">
                <CheckSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-3xl mt-1 font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{stats.total}</p>
              </div>
            </div>
          </Card>

          <Card gradient hover className="animate-fadeIn" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg shadow-green-500/30">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-3xl mt-1 font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stats.completed}</p>
              </div>
            </div>
          </Card>

          <Card gradient hover className="animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg shadow-amber-500/30">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-3xl mt-1 font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">{stats.inProgress}</p>
              </div>
            </div>
          </Card>

          <Card gradient hover className="animate-fadeIn" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-gray-400 to-gray-600 rounded-xl shadow-lg shadow-gray-400/30">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Not Started</p>
                <p className="text-3xl mt-1 font-bold bg-gradient-to-r from-gray-600 to-gray-800 bg-clip-text text-transparent">{stats.notStarted}</p>
              </div>
            </div>
          </Card>
        </div>

        {stats.total > 0 && (
          <Card gradient className="mb-8 animate-fadeIn" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/30">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3>Overall Progress</h3>
                <p className="text-sm text-muted-foreground">Your journey to success</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <ProgressBar value={stats.completed} max={stats.total} className="flex-1" />
              <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {Math.round((stats.completed / stats.total) * 100)}%
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </Card>
        )}

        <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.6s' }}>
          <h3 className="mb-6 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-primary" />
            Recent Tasks
          </h3>
          <div className="space-y-3">
            {recentTasks.map((task, index) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-5 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100/50 hover:border-indigo-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
                onClick={() => navigate('/tasks')}
                style={{ animationDelay: `${0.7 + index * 0.1}s` }}
              >
                <div className="flex-1">
                  <h4 className="mb-1.5">{task.title}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                </div>
                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  <Badge variant={task.difficulty}>{task.difficulty}</Badge>
                  <Badge variant={task.status}>
                    {task.status.replace('-', ' ')}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Projects Portfolio Summary */}
        <Card gradient className="mt-6 animate-fadeIn" style={{ animationDelay: '0.8s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-primary" />
              Projects Portfolio
            </h3>
            <button
              onClick={() => navigate('/projects')}
              className="text-sm text-primary hover:underline font-medium"
            >
              View all →
            </button>
          </div>
          {projects.length === 0 ? (
            <div
              className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-dashed border-indigo-200 text-center cursor-pointer hover:border-indigo-400 transition-colors"
              onClick={() => navigate('/projects')}
            >
              <FolderGit2 className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
              <p className="text-sm text-indigo-600 font-medium">Start building real-world projects</p>
              <p className="text-xs text-muted-foreground mt-1">Build proof of your skills for employers</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100 text-center">
                <p className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{projects.length}</p>
                <p className="text-xs text-muted-foreground mt-1">Total</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-white to-green-50/30 rounded-xl border border-green-100 text-center">
                <p className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{projects.filter(p => p.status === 'completed').length}</p>
                <p className="text-xs text-muted-foreground mt-1">Completed</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-white to-gray-50/30 rounded-xl border border-gray-100 text-center">
                <p className="text-2xl font-bold text-gray-800">{projects.filter(p => p.githubUrl).length}</p>
                <p className="text-xs text-muted-foreground mt-1">On GitHub</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
