import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <p className="feed-status">Vérification de la session…</p>;
  if (status === "anon") return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}
