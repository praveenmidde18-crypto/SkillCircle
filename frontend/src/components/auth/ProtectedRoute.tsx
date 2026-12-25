import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { UserRole } from "../../types/auth";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-24 flex flex-col items-center justify-center text-center">
        <Loader2
          className="w-6 h-6 text-[#1D4ED8] animate-spin mb-3"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-slate-700">
          Verifying your session...
        </p>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === "ADMIN" ? "/admin" : "/dashboard";
    return (
      <Navigate
        to={fallbackPath}
        replace
        state={{
          notice: "You do not have permission to access that section.",
        }}
      />
    );
  }

  return <>{children}</>;
}
