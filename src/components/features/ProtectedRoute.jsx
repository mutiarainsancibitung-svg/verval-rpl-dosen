import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ requiredRole, redirectTo, fallback = null, children }) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || (requiredRole && role !== requiredRole)) {
    if (fallback) {
      return fallback;
    }
    return <Navigate to={redirectTo || '/'} replace />;
  }

  return children;
}
