import { Navigate, Outlet } from 'react-router-dom';
import { UserProfile, UserRole } from '../types';

interface ProtectedRouteProps {
  user: UserProfile | null;
  allowedRoles: UserRole[];
}

export default function ProtectedRoute({ user, allowedRoles }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
