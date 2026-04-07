import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  Dumbbell,
  Shield,
  ShieldCheck,
  Lock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { loginSchema } from "../../utils/validators";
import { loginUser } from "../../api/auth.api";
import useAuth from "../../hooks/useAuth";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const { mutate, isPending } = useMutation({
    mutationFn: loginUser,
    onSuccess: (res) => {
      const { token, user } = res.data;
      localStorage.setItem("token", token); // overwrite any old token
      login(token, user);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      if (user.role === "admin") navigate("/admin/dashboard");
      else if (user.role === "staff") navigate("/staff/dashboard");
      else navigate("/dashboard");
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message ||
        "Invalid email or password. Please check your credentials and try again.";
      setServerError(msg);
    },
  });

  const onSubmit = (data) => {
    localStorage.removeItem("token"); // <--- clear old token
    setServerError("");
    mutate(data);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center px-4 py-10">
      {/* Logo + Title */}
      <div className="flex flex-col items-center mb-6">
        <Link
          to="/"
          className="w-16 h-16 bg-[#E3F2FD] rounded-2xl flex items-center justify-center mb-4 shadow-sm"
        >
          <Dumbbell className="w-8 h-8 text-[#1565C0]" strokeWidth={2.5} />
        </Link>
        <h1 className="text-2xl font-black italic tracking-tight text-[#1565C0] uppercase">
          FitZone Gym
        </h1>
        <p className="text-sm text-[#757575] mt-1 font-medium">
          Access your elite performance portal
        </p>
      </div>

      {/* Error Banner */}
      {serverError && (
        <div className="w-full max-w-sm mb-4 bg-[#FFEBEE] border border-[#EF9A9A] rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-[#C62828] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#C62828]">Login Failed</p>
            <p className="text-sm text-[#C62828] mt-0.5">{serverError}</p>
          </div>
        </div>
      )}

      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          {/* Email */}
          <div>
            <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
              Email Address
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="name@domain.com"
              autoComplete="email"
              className={`w-full h-11 px-3 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-[#FAFAFA] outline-none transition focus:border-[#1565C0] focus:bg-white focus:ring-2 focus:ring-[#E3F2FD] ${
                errors.email ? "border-[#C62828]" : "border-[#E0E0E0]"
              }`}
            />
            {errors.email && (
              <p className="text-xs text-[#C62828] mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-bold tracking-widest text-[#1565C0] uppercase hover:text-[#1152a3] transition"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                className={`w-full h-11 px-3 pr-10 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-[#FAFAFA] outline-none transition focus:border-[#1565C0] focus:bg-white focus:ring-2 focus:ring-[#E3F2FD] ${
                  errors.password ? "border-[#C62828]" : "border-[#E0E0E0]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#616161] transition"
                tabIndex={-1}
              >
                {showPassword ? (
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

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full h-11 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-70 text-white text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 transition"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Login
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[#E0E0E0]" />
          <span className="text-xs text-[#9E9E9E] font-medium">OR</span>
          <div className="flex-1 h-px bg-[#E0E0E0]" />
        </div>

        {/* Register Link */}
        <p className="text-center text-sm text-[#757575]">
          New to the gym?{" "}
          <Link
            to="/register"
            className="text-[#1565C0] font-semibold hover:text-[#1152a3] transition"
          >
            Create an account
          </Link>
        </p>
      </div>

      {/* Security Icons */}
      <div className="flex items-center gap-6 mt-8">
        <Shield className="w-6 h-6 text-[#BDBDBD]" />
        <ShieldCheck className="w-6 h-6 text-[#BDBDBD]" />
        <Lock className="w-6 h-6 text-[#BDBDBD]" />
      </div>
      <Link to="/" className="p-6 ">
        ◀ Back
      </Link>
    </div>
  );
}
