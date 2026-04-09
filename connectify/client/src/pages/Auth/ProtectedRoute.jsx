import { Navigate, Outlet } from "react-router-dom";
import { useUser } from "../../context/UserContext";

// Wraps routes that require authentication
// If no user is saved, redirect to the login page
const ProtectedRoute = () => {
  const { currentUser } = useUser();
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
