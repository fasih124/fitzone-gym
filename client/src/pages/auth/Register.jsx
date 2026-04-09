import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  User,
  BadgeCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { z } from "zod";
import { registerUser } from "../../api/auth.api";
import useAuth from "../../hooks/useAuth";

// Register uses a simpler schema (no confirmPassword shown in Figma)
const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["customer", "staff"]).default("customer"),
});

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState("customer");
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: "customer" },
  });

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setValue("role", role);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: registerUser,
    onSuccess: (res) => {
      const { token, user } = res.data;
      login(token, user);
      toast.success(`Welcome to FitZone, ${user.name.split(" ")[0]}!`);
      if (user.role === "admin") navigate("/admin/dashboard");
      else if (user.role === "staff") navigate("/staff/dashboard");
      else navigate("/dashboard");
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message || "Registration failed. Please try again.";
      toast.error(msg);
    },
  });

  const onSubmit = (data) => mutate(data);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-6 sm:py-10 relative overflow-hidden overflow-x-hidden"
      style={{
        background:
          "linear-gradient(135deg, #dbeafe 0%, #ffffff 40%, #ffffff 60%, #fce7f3 100%)",
      }}
    >
      {/* Card */}
      <div className="   max-w-md w-full bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-4 sm:px-6 md:px-8 py-6 sm:py-8">
        {/* Logo */}
        <div className="text-center mb-2">
          <span className="text-2xl font-black italic text-[#1565C0] tracking-tight">
            FitZone Gym
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-[#212121] text-center mt-2 sm:mt-3 mb-1">
          Create Account
        </h1>
        <p className="text-sm text-[#757575] text-center  mb-5 sm:mb-6">
          Join the community of architectural athletes.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 sm:space-y-5"
        >
          {/* Role Selector */}
          <div>
            <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-2">
              Select Your Role
            </label>
            <div className=" grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {/* Customer */}
              <button
                type="button"
                onClick={() => handleRoleSelect("customer")}
                className={`flex flex-col items-center justify-center gap-2 py-3 sm:py-4 px-2.5 sm:px-3 rounded-[8px] border-2 transition cursor-pointer active:scale-[0.98] ${
                  selectedRole === "customer"
                    ? "border-[#1565C0] bg-[#E3F2FD]"
                    : "border-[#E0E0E0] bg-[#FAFAFA] hover:border-[#BDBDBD]"
                }`}
              >
                <User
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${
                    selectedRole === "customer"
                      ? "text-[#1565C0]"
                      : "text-[#9E9E9E]"
                  }`}
                />
                <span
                  className={`text-sm font-semibold ${
                    selectedRole === "customer"
                      ? "text-[#1565C0]"
                      : "text-[#616161]"
                  }`}
                >
                  I'm a Customer
                </span>
              </button>

              {/* Staff */}
              <button
                type="button"
                onClick={() => handleRoleSelect("staff")}
                className={`flex flex-col items-center justify-center gap-2 py-3 sm:py-4 px-2.5 sm:px-3 rounded-[8px] border-2 transition cursor-pointer active:scale-[0.98] ${
                  selectedRole === "staff"
                    ? "border-[#1565C0] bg-[#E3F2FD]"
                    : "border-[#E0E0E0] bg-[#FAFAFA] hover:border-[#BDBDBD]"
                }`}
              >
                <BadgeCheck
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${
                    selectedRole === "staff"
                      ? "text-[#1565C0]"
                      : "text-[#9E9E9E]"
                  }`}
                />
                <span
                  className={`text-sm font-semibold ${
                    selectedRole === "staff"
                      ? "text-[#1565C0]"
                      : "text-[#616161]"
                  }`}
                >
                  I'm a Staff Member
                </span>
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
              Full Name
            </label>
            <input
              {...register("name")}
              type="text"
              placeholder="Alex Johnson"
              autoComplete="name"
              className={`w-full h-11 sm:h-11 px-3 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-white outline-none transition focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] ${
                errors.name ? "border-[#C62828]" : "border-[#E0E0E0]"
              }`}
            />
            {errors.name && (
              <p className="text-xs text-[#C62828] mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
              Email Address
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="alex@example.com"
              autoComplete="email"
              className={`w-full h-11 sm:h-11 px-3 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-white outline-none transition focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] ${
                errors.email ? "border-[#C62828]" : "border-[#E0E0E0]"
              }`}
            />
            {errors.email && (
              <p className="text-xs text-[#C62828] mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="new-password"
                className={`w-full h-11 sm:h-11 px-3 pr-10 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-white outline-none transition focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] ${
                  errors.password ? "border-[#C62828]" : "border-[#E0E0E0]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#616161] transition"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password ? (
              <p className="text-xs text-[#C62828] mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {errors.password.message}
              </p>
            ) : (
              <p className="text-xs text-[#9E9E9E] mt-1">
                Password must be at least 6 characters
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full h-11 sm:h-11 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-70 text-white text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 transition"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Create Account
          </button>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-[#757575] mt-5">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#1565C0] font-semibold hover:text-[#1152a3] transition"
          >
            Login
          </Link>
        </p>
      </div>

      {/* Footer */}
      <p className="text-[11px] text-[#9E9E9E] tracking-widest uppercase mt-5 sm:mt-6">
        © 2024 FitZone Gym • Precision Fitness Management
      </p>
    </div>
  );
}
