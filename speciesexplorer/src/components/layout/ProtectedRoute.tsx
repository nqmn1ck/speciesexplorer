import { Navigate, Outlet, useLocation } from "react-router-dom";

/** Wrap protected routes. Pass auth state from your auth context. */
export function ProtectedRoute({ isAuthenticated }: { isAuthenticated: boolean }) {
  const location = useLocation();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}
