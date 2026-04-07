import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Dumbbell, LogOut, User } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import useAuthStore from "../../store/authStore";

const getDashboard = (role) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "staff") return "/staff/dashboard";
  return "/dashboard";
};

const Navbar = ({ onMenuClick }) => {
  const { user, isAuthenticated } = useAuth();
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-border shadow-card sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Left — logo + mobile hamburger */}
        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded hover:bg-gray-100"
            >
              <Menu size={20} />
            </button>
          )}
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-primary text-lg"
          >
            <Dumbbell size={24} />
            FitZone Gym
          </Link>
        </div>

        {/* Right — auth actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboard(user.role)}
                className="hidden sm:flex items-center gap-1.5 text-sm 
                           text-text-secondary hover:text-primary"
              >
                <User size={16} />
                {user.name}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-text-secondary 
                           hover:text-error transition-colors"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-medium text-[#212121] hover:text-[#1565C0] transition px-2"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="text-sm font-semibold text-white bg-[#1565C0] hover:bg-[#1152a3] transition px-4 py-2 rounded-[6px]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
