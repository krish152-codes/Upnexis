import { TrendingUp, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { Badge } from '../components/Badge';

export function Progress() {
  const { tasks } = useApp();

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
  };

  const subjectProgress = tasks.reduce((acc, task) => {
    const key = task.domain || 'General';
    if (!acc[key]) {
      acc[key] = { total: 0, completed: 0 };
    }
    acc[key].total++;
    if (task.status === 'completed') {
      acc[key].completed++;
    }
    return acc;
  }, {} as Record<string, { total: number; completed: number }>);

  if (tasks.length === 0) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-primary" />
              Progress
            </h1>
            <p className="text-muted-foreground mt-2">Track your learning journey</p>
          </div>

          <div className="animate-scaleIn">
            <EmptyState
              icon={<TrendingUp className="w-24 h-24 animate-float" />}
              title="No progress to show yet"
              description="Start completing tasks to track your progress and see your growth over time."
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 animate-slideInFromLeft">
          <h1 className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" />
            Progress
          </h1>
          <p className="text-muted-foreground mt-2">Track your learning journey and achievements</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.1s' }}>
            <p className="text-sm text-muted-foreground mb-2">Total Tasks</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{stats.total}</p>
          </Card>

          <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.2s' }}>
            <p className="text-sm text-muted-foreground mb-2">Completed</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stats.completed}</p>
          </Card>

          <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            <p className="text-sm text-muted-foreground mb-2">In Progress</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">{stats.inProgress}</p>
          </Card>
        </div>

        <Card gradient className="mb-8 animate-fadeIn" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/30">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3>Overall Progress</h3>
              <p className="text-sm text-muted-foreground">Your journey so far</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Completion Rate</span>
                <span className="text-sm text-muted-foreground">
                  {Math.round((stats.completed / stats.total) * 100)}%
                </span>
              </div>
              <ProgressBar value={stats.completed} max={stats.total} />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <Badge variant="completed">{stats.completed}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">In Progress</p>
                <Badge variant="in-progress">{stats.inProgress}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Not Started</p>
                <Badge variant="not-started">{stats.total - stats.completed - stats.inProgress}</Badge>
              </div>
            </div>
          </div>
        </Card>

        {Object.keys(subjectProgress).length > 0 && (
          <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.5s' }}>
            <h3 className="mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Progress by Subject
            </h3>
            <div className="space-y-6">
              {Object.entries(subjectProgress).map(([subject, data], index) => (
                <div key={subject} className="p-5 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100 animate-fadeIn" style={{ animationDelay: `${0.6 + index * 0.1}s` }}>
                  <div className="flex items-center justify-between mb-3">
                    <h4>{subject}</h4>
                    <span className="text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                      {data.completed} of {data.total} completed
                    </span>
                  </div>
                  <ProgressBar value={data.completed} max={data.total} />
                  <p className="mt-2 text-sm text-muted-foreground">
                    {Math.round((data.completed / data.total) * 100)}% complete
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
