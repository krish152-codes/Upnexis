// frontend/src/app/components/Layout.tsx
// Main app layout with sidebar nav, dark mode toggle, and floating AI mentor

import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Home, CheckSquare, FileText, User, LogOut, Sparkles, FolderTree,
  Zap, Award, FolderGit2, Bot, Briefcase, BarChart2, Moon, Sun, TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FloatingMentor } from './FloatingMentor';
import { useState, useEffect } from 'react';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useApp();
  const [isDark, setIsDark] = useState(() => localStorage.getItem('upnexis_theme') === 'dark');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('upnexis_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('upnexis_theme', 'light');
    }
  }, [isDark]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/domains', icon: FolderTree, label: 'Domains' },
    { path: '/skills', icon: Zap, label: 'Skills' },
    { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { path: '/projects', icon: FolderGit2, label: 'Projects' },
    { path: '/certificates', icon: Award, label: 'Certificates' },
    { path: '/mentorship', icon: Bot, label: 'AI Mentor' },
    { path: '/jobs', icon: Briefcase, label: 'Jobs' },
    { path: '/analytics', icon: BarChart2, label: 'Analytics' },
    { path: '/progress', icon: TrendingUp, label: 'Progress' },
    { path: '/resume', icon: FileText, label: 'Resume' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  const mobileNavItems = navItems.slice(0, 6);

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-indigo-50/20 dark:from-gray-950 dark:to-indigo-950/20">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-72 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-indigo-100/50 dark:border-indigo-900/50 shadow-xl">
        <div className="p-6 border-b border-indigo-100/50 dark:border-indigo-900/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent font-bold">
                Upnexis
              </h1>
            </div>
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900 text-gray-500 dark:text-gray-400 hover:text-indigo-600 transition-all"
              title={isDark ? 'Light Mode' : 'Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Universal AI Career Platform</p>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 transform hover:scale-105 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/50 hover:text-indigo-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-indigo-100/50 dark:border-indigo-900/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 transition-all duration-300"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden flex items-center justify-around bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-t border-indigo-100/50 py-3 shadow-xl">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl transition-all duration-300 ${
                  isActive ? 'text-indigo-600 scale-110' : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </main>

      {/* Floating AI Mentor — visible on ALL pages */}
      <FloatingMentor />
    </div>
  );
}
