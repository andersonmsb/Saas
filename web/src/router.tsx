import { createBrowserRouter, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Schedule from './pages/Schedule';
import Patients from './pages/Patients';
import Financial from './pages/Financial';
import Settings from './pages/Settings';
import Services from './pages/Services';
import Team from './pages/Team';
import PatientProfile from './pages/PatientProfile';
import Support from './pages/Support';
import Layout from './components/Layout';
import { useAuth } from './contexts/AuthContext';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc]">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">Autenticando...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: '/',
        element: <Dashboard />,
      },
      {
        path: '/schedule',
        element: <Schedule />,
      },
      {
        path: '/patients',
        element: <Patients />,
      },
      {
        path: '/patients/:id',
        element: <PatientProfile />,
      },
      {
        path: '/financial',
        element: <Financial />,
      },
      {
        path: '/services',
        element: <Services />,
      },
      {
        path: '/team',
        element: <Team />,
      },
      {
        path: '/settings',
        element: <Settings />,
      },
      {
        path: '/support',
        element: <Support />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
