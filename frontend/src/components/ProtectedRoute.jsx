import { Loader2 } from 'lucide-react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ allowedRole, children }) {
  const { loading, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F6F8] px-4 text-[#172B3A]">
        <div className="ab-card flex items-center gap-3 rounded-lg px-5 py-4 text-sm font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-[#159A96]" aria-hidden="true" />
          <span>Verifying clinical workspace session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const homeForRole =
      user.role === 'staff' ? '/staff/dashboard' : '/patient/dashboard';
    return <Navigate to={homeForRole} replace />;
  }

  return children;
}
