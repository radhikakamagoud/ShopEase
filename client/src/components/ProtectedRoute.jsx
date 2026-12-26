import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Verifying session..." />;
  }

  if (!isAuthenticated) {
    const loginPath = adminOnly ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Admin access required</h3>
          <p>You don&apos;t have permission to view this dashboard. Sign in with an admin account.</p>
          <a href="/admin/login" className="btn btn-primary">
            Admin Login
          </a>
        </div>
      </div>
    );
  }

  return children;
}
