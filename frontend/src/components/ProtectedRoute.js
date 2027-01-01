import React from "react";
import { Navigate, Link } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6FA] dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600/25 border-t-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/LoginPage" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role_key)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="lms-card max-w-md w-full p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <FaLock className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Restricted to {allowedRoles.join(" / ")}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Your current role (<strong className="font-mono">{user.role_key}</strong>) does not have permission to open this console view.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/Services" className="lms-btn-primary">
              Browse Catalog
            </Link>
            <Link to="/" className="lms-btn-secondary">
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children || null;
}

export default ProtectedRoute;
