import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';
import { Loader2, AlertTriangle } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-cobalt animate-spin" />
        <span className="text-sm text-brand-slateText">Verifying campus session...</span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.status === 'SUSPENDED') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-brand-surfaceElevated border border-red-500/30 rounded-2xl p-6 text-center shadow-card-3d">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Account Suspended</h2>
          <p className="text-xs text-brand-slateText mb-4">
            Your institutional account access has been restricted by the College Administrator. Please contact the campus placement cell for compliance review.
          </p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to the appropriate home dashboard for their authenticated role
    const targetMap: Record<UserRole, string> = {
      STUDENT: '/student/dashboard',
      COMPANY: '/company/dashboard',
      ACADEMICIAN: '/academician/dashboard',
      COLLEGE_ADMIN: '/admin/dashboard',
    };
    return <Navigate to={targetMap[user.role]} replace />;
  }

  return <>{children}</>;
};
