import { Navigate, Outlet } from "react-router-dom";
import { useApp } from "@/context/AppContext";

/** Signed-out visitors never see the app shell. */
const RequireAuth = () => {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default RequireAuth;
