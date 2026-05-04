import { createBrowserRouter, Navigate } from 'react-router';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Domains } from './pages/Domains';
import { Skills } from './pages/Skills';
import { Tasks } from './pages/Tasks';
import { Projects } from './pages/Projects';
import { Certificates } from './pages/Certificates';
import { Progress } from './pages/Progress';
import { Resume } from './pages/Resume';
import { Profile } from './pages/Profile';
import { Mentorship } from './pages/Mentorship';
import { JobMatching } from './pages/JobMatching';
import { Analytics } from './pages/Analytics';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  {
    path: '/',
    element: (<ProtectedRoute><Layout /></ProtectedRoute>),
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'domains', element: <Domains /> },
      { path: 'skills', element: <Skills /> },
      { path: 'tasks', element: <Tasks /> },
      { path: 'projects', element: <Projects /> },
      { path: 'certificates', element: <Certificates /> },
      { path: 'progress', element: <Progress /> },
      { path: 'resume', element: <Resume /> },
      { path: 'profile', element: <Profile /> },
      { path: 'mentorship', element: <Mentorship /> },
      { path: 'jobs', element: <JobMatching /> },
      { path: 'analytics', element: <Analytics /> },
    ],
  },
  { path: '*', element: <Navigate to="/login" replace /> },
]);
