import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { AdminShellSkeleton } from '../ui/Skeletons';

export function AdminGuard() {
  const { admin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <AdminShellSkeleton />;
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
