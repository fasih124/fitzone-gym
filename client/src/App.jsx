import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import useAuthStore from "./store/authStore";
import useAuth from "./hooks/useAuth";

// Route guards
import ProtectedRoute from "./components/common/ProtectedRoute";
import PublicOnlyRoute from "./components/common/PublicOnlyRoute";

// ── Public pages ─────────────────────────────────────────────────────────
import Home from "./pages/public/Home";
import StaffProfile from "./pages/public/StaffProfile";
import BookingSuccess from "./pages/public/BookingSuccess";

// ── Auth pages ───────────────────────────────────────────────────────────
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

// ── Customer pages ───────────────────────────────────────────────────────
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import MyAppointments from "./pages/customer/MyAppointments";
import Profile from "./pages/customer/Profile";

// ── Staff pages ──────────────────────────────────────────────────────────
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffSchedule from "./pages/staff/StaffSchedule";
import StaffAvailability from "./pages/staff/StaffAvailability";

// ── Admin pages ──────────────────────────────────────────────────────────
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminStaff from "./pages/admin/AdminStaff";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";

// ────────────────────────────────────────────────────────

import "./App.css";

function App() {
  const initAuth = useAuthStore((s) => s.initAuth);
  const { isLoading } = useAuth();

  useEffect(() => {
    initAuth();
  }, []);

  // Block rendering until session is restored
  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-text-secondary text-sm animate-pulse">Loading...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* ── Auth routes (redirect away if already logged in) ───── */}
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPassword />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <PublicOnlyRoute>
              <ResetPassword />
            </PublicOnlyRoute>
          }
        />

        {/* ── Public routes ──────────────────────────────────────── */}
        <Route
          path="/"
          element={
            // <PageWrapper>
            <Home />
            //  </PageWrapper>
          }
        />
        {/* <Route path="/" element={<Home />} /> */}
        <Route path="/staff/:id" element={<StaffProfile />} />
        <Route path="/booking-success" element={<BookingSuccess />} />

        {/* ── Customer routes ─────────────────────────────────────── */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-appointments"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <MyAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* ── Staff routes ─────────────────────────────────────────── */}
        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute allowedRoles={["staff"]}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/schedule"
          element={
            <ProtectedRoute allowedRoles={["staff"]}>
              <StaffSchedule />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/availability"
          element={
            <ProtectedRoute allowedRoles={["staff"]}>
              <StaffAvailability />
            </ProtectedRoute>
          }
        />

        {/* ── Admin routes ─────────────────────────────────────────── */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminStaff />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminCustomers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminSettings />
            </ProtectedRoute>
          }
        />

        {/* ── Fallback ─────────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
