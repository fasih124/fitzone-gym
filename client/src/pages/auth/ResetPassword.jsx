import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  RotateCcw,
  Lock,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { resetPasswordSchema } from "../../utils/validators";
import { resetPassword } from "../../api/auth.api";

export default function ResetPassword() {
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(false);
  const { token } = useParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const newPassword = watch("password", "");
  const confirmPassword = watch("confirmPassword", "");

  useEffect(() => {
    setPasswordsMatch(
      newPassword.length >= 6 &&
        confirmPassword.length >= 6 &&
        newPassword === confirmPassword,
    );
  }, [newPassword, confirmPassword]);

  const { mutate, isPending } = useMutation({
    mutationFn: (data) => resetPassword({ token, password: data.password }),
    onSuccess: () => {
      toast.success("Password updated successfully!");
      setTimeout(() => navigate("/login"), 1500);
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message ||
        "Reset link is invalid or expired. Please request a new one.";
      toast.error(msg);
    },
  });

  const onSubmit = (data) => mutate(data);

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Navbar */}
      <nav className="h-14 bg-white border-b border-[#E0E0E0] flex items-center px-6 md:px-10">
        <Link
          to="/"
          className="text-xl font-black italic text-[#1565C0] tracking-tight mr-auto"
        >
          FitZone Gym
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm text-[#616161] font-medium mr-8">
          <span className="hover:text-[#212121] cursor-pointer transition">
            Classes
          </span>
          <span className="hover:text-[#212121] cursor-pointer transition">
            Memberships
          </span>
          <span className="hover:text-[#212121] cursor-pointer transition">
            Locations
          </span>
          <span className="hover:text-[#212121] cursor-pointer transition">
            Schedule
          </span>
        </div>
        <div className="flex items-center gap-3">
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
      </nav>

      {/* Main */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
        {/* Watermark */}
        <div
          className="absolute bottom-0 left-0 right-0 flex items-end justify-center pointer-events-none select-none overflow-hidden"
          style={{ height: "220px" }}
        >
          <span
            className="text-[120px] md:text-[160px] font-black italic tracking-tighter leading-none"
            style={{ color: "rgba(21, 101, 192, 0.06)" }}
          >
            FITZONE
          </span>
        </div>

        {/* Card */}
        <div className="w-full max-w-md bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-8 py-8 relative z-10">
          {/* Icon */}
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 bg-[#E3F2FD] rounded-2xl flex items-center justify-center">
              <div className="relative">
                <RotateCcw className="w-7 h-7 text-[#1565C0]" strokeWidth={2} />
                <Lock
                  className="w-3.5 h-3.5 text-[#1565C0] absolute -bottom-1 -right-1"
                  strokeWidth={2.5}
                />
              </div>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-bold text-[#212121] text-center mb-1">
            Set New Password
          </h1>
          <p className="text-sm text-[#757575] text-center mb-7">
            Ensure your account stays secure with a strong password.
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5"
          >
            {/* New Password */}
            <div>
              <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showNew ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className={`w-full h-12 px-3 pr-10 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-[#FAFAFA] outline-none transition focus:border-[#1565C0] focus:bg-white focus:ring-2 focus:ring-[#E3F2FD] ${
                    errors.password ? "border-[#C62828]" : "border-[#E0E0E0]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#616161] transition"
                  tabIndex={-1}
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#C62828] mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  {...register("confirmPassword")}
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className={`w-full h-12 px-3 pr-10 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-[#FAFAFA] outline-none transition focus:border-[#1565C0] focus:bg-white focus:ring-2 focus:ring-[#E3F2FD] ${
                    errors.confirmPassword
                      ? "border-[#C62828]"
                      : "border-[#E0E0E0]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#616161] transition"
                  tabIndex={-1}
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-[#C62828] mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Passwords match indicator */}
            {passwordsMatch && (
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32]" />
                <span className="text-sm text-[#616161]">Passwords match</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full h-12 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-70 text-white text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 transition"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </form>
        </div>

        {/* Help link */}
        <p className="text-sm text-[#9E9E9E] mt-5 relative z-10">
          Need help? Contact our{" "}
          <span className="text-[#1565C0] font-semibold cursor-pointer hover:underline">
            Support Team
          </span>
        </p>
      </div>
    </div>
  );
}
