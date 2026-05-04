import { TrendingUp, CheckSquare, Award, Zap, Clock, Target, BarChart2, Activity } from 'lucide-react';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../context/AppContext';

export function Analytics() {
  const { tasks, skills, certificates, domains, achievements } = useApp();

  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;

  const byDifficulty = {
    easy: tasks.filter((t) => t.difficulty === 'easy').length,
    medium: tasks.filter((t) => t.difficulty === 'medium').length,
    hard: tasks.filter((t) => t.difficulty === 'hard').length,
  };
  const byDifficultyCompleted = {
    easy: tasks.filter((t) => t.difficulty === 'easy' && t.status === 'completed').length,
    medium: tasks.filter((t) => t.difficulty === 'medium' && t.status === 'completed').length,
    hard: tasks.filter((t) => t.difficulty === 'hard' && t.status === 'completed').length,
  };

  const proficiencyDist = {
    beginner: skills.filter((s) => s.proficiency === 'beginner').length,
    intermediate: skills.filter((s) => s.proficiency === 'intermediate').length,
    advanced: skills.filter((s) => s.proficiency === 'advanced').length,
    expert: skills.filter((s) => s.proficiency === 'expert').length,
  };

  const domainTaskCounts = domains.map((d) => ({
    name: d.name,
    total: tasks.filter((t) => t.domain === d.name).length,
    completed: tasks.filter((t) => t.domain === d.name && t.status === 'completed').length,
  })).filter((d) => d.total > 0).sort((a, b) => b.total - a.total);

  const stats = [
    { label: 'Tasks Completed', value: completed, icon: CheckSquare, color: 'from-green-500 to-emerald-600', shadow: 'shadow-green-500/30' },
    { label: 'Completion Rate', value: `${completionRate}%`, icon: Target, color: 'from-indigo-500 to-purple-600', shadow: 'shadow-indigo-500/30' },
    { label: 'Skills Added', value: skills.length, icon: Zap, color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/30' },
    { label: 'Certificates', value: certificates.length, icon: Award, color: 'from-pink-500 to-rose-600', shadow: 'shadow-pink-500/30' },
    { label: 'In Progress', value: inProgress, icon: Clock, color: 'from-blue-500 to-cyan-600', shadow: 'shadow-blue-500/30' },
    { label: 'Achievements', value: achievements.length, icon: TrendingUp, color: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/30' },
  ];

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 animate-slideInFromLeft">
          <h1 className="flex items-center gap-3">
            <BarChart2 className="w-8 h-8 text-primary" />
            Analytics
          </h1>
          <p className="text-muted-foreground mt-1">Track your growth, progress, and skill development</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {stats.map((stat, i) => (
            <Card gradient hover key={i} className="animate-fadeIn" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="flex items-center gap-3">
                <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-xl shadow-lg ${stat.shadow}`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Task Progress by Difficulty */}
          <Card gradient className="animate-fadeIn">
            <div className="flex items-center gap-2 mb-5">
              <Activity className="w-5 h-5 text-primary" />
              <h3>Task Progress by Difficulty</h3>
            </div>
            {totalTasks === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <CheckSquare className="w-10 h-10 mx-auto mb-2 text-indigo-200" />
                <p>No tasks yet. Generate tasks to see analytics.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {[
                  { key: 'easy', label: 'Easy', color: 'from-green-500 to-emerald-500' },
                  { key: 'medium', label: 'Medium', color: 'from-amber-500 to-orange-500' },
                  { key: 'hard', label: 'Hard', color: 'from-red-500 to-rose-500' },
                ].map(({ key, label, color }) => {
                  const total = byDifficulty[key as keyof typeof byDifficulty];
                  const done = byDifficultyCompleted[key as keyof typeof byDifficultyCompleted];
                  return (
                    <div key={key}>
                      <div className="flex justify-between mb-1.5">
                        <span className="text-sm font-medium">{label}</span>
                        <span className="text-sm text-muted-foreground">{done}/{total}</span>
                      </div>
                      <ProgressBar value={done} max={total || 1} />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Skill Proficiency Distribution */}
          <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-5">
              <Zap className="w-5 h-5 text-primary" />
              <h3>Skill Proficiency</h3>
            </div>
            {skills.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <Zap className="w-10 h-10 mx-auto mb-2 text-indigo-200" />
                <p>No skills added yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { key: 'beginner', label: 'Beginner', color: 'bg-gray-400' },
                  { key: 'intermediate', label: 'Intermediate', color: 'bg-blue-500' },
                  { key: 'advanced', label: 'Advanced', color: 'bg-indigo-500' },
                  { key: 'expert', label: 'Expert', color: 'bg-purple-600' },
                ].map(({ key, label, color }) => {
                  const count = proficiencyDist[key as keyof typeof proficiencyDist];
                  const pct = skills.length > 0 ? (count / skills.length) * 100 : 0;
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-sm w-24 font-medium">{label}</span>
                      <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-sm text-muted-foreground w-6 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Domain Progress */}
        <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h3>Progress by Domain</h3>
          </div>
          {domainTaskCounts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <TrendingUp className="w-10 h-10 mx-auto mb-2 text-indigo-200" />
              <p>Add domains and generate tasks to track domain progress.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {domainTaskCounts.map((d, i) => (
                <div key={d.name} className="animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-sm font-medium">{d.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {d.completed}/{d.total} tasks · {d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0}%
                    </span>
                  </div>
                  <ProgressBar value={d.completed} max={d.total} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
