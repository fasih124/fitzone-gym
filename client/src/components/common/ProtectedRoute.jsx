import { Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

// Redirects based on role
const getDashboard = (role) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "staff") return "/staff/dashboard";
  return "/dashboard";
};

// Usage: <ProtectedRoute allowedRoles={['customer']} />
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Wait for initAuth() to finish before deciding
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#E0E0E0] border-t-[#1565C0] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboard(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
