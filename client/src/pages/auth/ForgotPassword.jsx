import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  Info,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { forgotPasswordSchema } from "../../utils/validators";
import { forgotPassword } from "../../api/auth.api";

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const { mutate, isPending } = useMutation({
    mutationFn: forgotPassword,
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";
      toast.error(msg);
    },
  });

  const onSubmit = (data) => mutate(data);

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col overflow-x-hidden">
      {/* Navbar */}
      <nav className="min-h-14 bg-white border-b  border-[#E0E0E0] flex items-center px-4 sm:px-6 md:px-10 flex flex-wrap gap-2">
        <Link
          to="/"
          className="text-xl font-black italic text-[#1565C0] tracking-tight mr-auto"
        >
          FitZone Gym
        </Link>
        <div className="hidden lg:flex items-center gap-8 text-sm text-[#616161] font-medium mr-8">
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
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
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

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center px-4 py-8 sm:py-12">
        {/* Back link */}
        <div className="w-full max-w-md mb-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm py-1 text-[#616161] hover:text-[#212121] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>

        {/* Card */}
        <div className="w-full max-w-md bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] overflow-hidden">
          {/* Blue top border */}
          <div className="h-1 bg-[#1565C0]" />

          <div className="p-3 sm:p-4 sm:p-6 md:p-8">
            {submitted ? (
              /* Success State */
              <div className="text-center py-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#E8F5E9] rounded-full flex items-center justify-start sm:justify-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#2E7D32]" />
                </div>
                <h2 className="text-xl sm:text-xl   sm:text-2xl font-bold text-[#212121] mb-2">
                  Check your inbox
                </h2>
                <p className="text-sm text-[#757575] mb-6">
                  We've sent a password reset link to your email address. It may
                  take a minute to arrive.
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1565C0] hover:text-[#1152a3] transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to login
                </Link>
              </div>
            ) : (
              /* Form State */
              <>
                <h1 className="text-xl sm:text-xl sm:text-2xl font-bold text-[#212121] mb-2">
                  Reset Password
                </h1>
                <p className="text-sm text-[#757575] mb-6 leading-relaxed">
                  Enter your email and we'll send a reset link to your
                  registered inbox.
                </p>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="space-y-4 sm:space-y-5"
                >
                  {/* Email */}
                  <div>
                    <label className="block text-[11px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9E9E9E]" />
                      <input
                        {...register("email")}
                        type="email"
                        placeholder="e.g. alex@example.com"
                        autoComplete="email"
                        className={`w-full h-11 sm:h-12 pl-10 pr-3 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-white outline-none transition focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] ${
                          errors.email ? "border-[#C62828]" : "border-[#E0E0E0]"
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs text-[#C62828] mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full h-11 sm:h-12 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-70 text-white text-sm font-semibold rounded-[6px] flex items-center justify-center gap-2 transition"
                  >
                    {isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Send Reset Link
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Hint */}
                <p className="text-xs text-[#9E9E9E] text-center mt-5 leading-relaxed">
                  Didn't receive an email? Check your spam folder or{" "}
                  <span className="text-[#1565C0] font-medium cursor-pointer hover:underline">
                    contact support
                  </span>
                  .
                </p>
              </>
            )}
          </div>
        </div>

        {/* Security Note */}
        {!submitted && (
          <div className="w-full max-w-md mt-4 bg-white rounded-[8px] border border-[#E0E0E0] p-3 sm:p-4 flex gap-3">
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-[#1565C0] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Info className="w-4 h-4 text-white" />
            </div>
            <p className="text-sm text-[#616161] leading-relaxed">
              <span className="font-semibold text-[#212121]">
                Security Note:
              </span>{" "}
              Reset links are valid for 24 hours. If you didn't request this,
              please ignore this message and ensure your account is secure.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t text-center border-[#E0E0E0] bg-white px-4 sm:px-6 md:px-10 py-4 flex flex-col md:flex-row items-center justify-between gap-2">
        <p className="text-xs text-[#9E9E9E]">
          © 2024 FitZone Gym Management. All rights reserved.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-5 text-xs text-[#757575]">
          <span className="hover:text-[#212121] cursor-pointer transition">
            Privacy Policy
          </span>
          <span className="hover:text-[#212121] cursor-pointer transition">
            Terms of Service
          </span>
          <span className="hover:text-[#212121] cursor-pointer transition">
            Help Center
          </span>
        </div>
      </footer>
    </div>
  );
}
