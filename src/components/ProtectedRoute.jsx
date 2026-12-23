import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Requires a signed-in user. Optional `roles` restricts by role (e.g. ['Admin']). */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.map((r) => r.toLowerCase()).includes(String(user.role).toLowerCase())) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
