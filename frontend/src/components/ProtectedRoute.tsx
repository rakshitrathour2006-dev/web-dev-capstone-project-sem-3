import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath } from "@/lib/api";
import type { Role } from "@/lib/types";

// Same rules as your original ProtectedRoute, now using react-router + the auth context.
export default function ProtectedRoute({ children, allowedRoles }: { children: ReactNode; allowedRoles?: Role[] }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-10 text-center text-sm text-muted-foreground">Loading…</div>;

  // 1. Not logged in -> login page (remember where they wanted to go)
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  // 2. Wrong role -> their own dashboard
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to={getDashboardPath(user.role)} replace />;

  // 3. Allowed
  return <>{children}</>;
}
