import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Lock, Shield, User } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
// import { updateProfile, changePassword } from "../../api/auth.api";
import { profileSchema, changePasswordSchema } from "../../utils/validators";
import PageWrapper from "../../components/layout/PageWrapper";

// ── Field label ────────────────────────────────────────────────────
function FieldLabel({ children }) {
  return (
    <label className="block text-[10px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
      {children}
    </label>
  );
}

// ── Text input ─────────────────────────────────────────────────────
function TextInput({ error, ...props }) {
  return (
    <div>
      <input
        {...props}
        className={`w-full h-11 px-3 rounded-[4px] border text-sm text-[#212121] placeholder-[#BDBDBD] bg-white outline-none transition focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] ${
          error ? "border-[#C62828]" : "border-[#E0E0E0]"
        } ${props.readOnly ? "bg-[#F5F5F5] text-[#9E9E9E] cursor-not-allowed" : ""}`}
      />
      {error && <p className="text-xs text-[#C62828] mt-1">{error}</p>}
    </div>
  );
}

export default function Profile() {
  const { user, setUser } = useAuth();
  const qc = useQueryClient();

  // ── Profile form ────────────────────────────────────────────────
  const {
    register: regProfile,
    handleSubmit: handleProfile,
    reset: resetProfile,
    formState: { errors: profileErrors, isDirty: profileDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (user) resetProfile({ name: user.name ?? "", phone: user.phone ?? "" });
  }, [user, resetProfile]);

  const { mutate: saveProfile, isPending: savingProfile } = useMutation({
    //mutationFn:  // updateProfile,
    onSuccess: (res) => {
      const updated = res.data?.data;
      if (updated) setUser(updated);
      toast.success("Profile updated successfully!");
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: () => toast.error("Failed to update profile. Please try again."),
  });

  // ── Password form ───────────────────────────────────────────────
  const {
    register: regPwd,
    handleSubmit: handlePwd,
    reset: resetPwd,
    formState: { errors: pwdErrors },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  const { mutate: savePwd, isPending: savingPwd } = useMutation({
    // mutationFn: changePassword,
    onSuccess: () => {
      toast.success("Password changed successfully!");
      resetPwd();
    },
    onError: (err) => {
      const msg = err.response?.data?.message || "Failed to change password.";
      toast.error(msg);
    },
  });

  return (
    <PageWrapper>
      {" "}
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        {/* Navbar */}
        {/* <nav className="h-14 bg-white border-b border-[#E0E0E0] flex items-center px-6 md:px-10 sticky top-0 z-50">
        <Link
          to="/"
          className="text-xl font-black italic text-[#1565C0] tracking-tight mr-auto"
        >
          FitZone Gym
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm text-[#616161] font-medium mr-8">
          {["Classes", "Memberships", "Locations", "Schedule"].map((item) => (
            <span
              key={item}
              className="hover:text-[#212121] cursor-pointer transition"
            >
              {item}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-[#616161] hover:text-[#1565C0] transition"
          >
            Dashboard
          </Link>
          <Link
            to="/my-appointments"
            className="text-sm font-medium text-[#616161] hover:text-[#1565C0] transition"
          >
            My Bookings
          </Link>
        </div>
      </nav> */}

        <div className="max-w-2xl mx-auto w-full px-4 md:px-8 py-8 space-y-5">
          {/* Heading */}
          <div>
            <h1 className="text-3xl font-black text-[#212121]">My Profile</h1>
            <p className="text-sm text-[#757575] mt-1">
              Manage your personal information and account security.
            </p>
          </div>

          {/* ── Card 1: Personal Info ── */}
          <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6">
            {/* Avatar + badge */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 bg-[#F0F0F0] rounded-[12px] flex items-center justify-center mb-3 border border-[#E0E0E0]">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover rounded-[12px]"
                  />
                ) : (
                  <User className="w-10 h-10 text-[#BDBDBD]" />
                )}
              </div>
              <span className="text-[10px] font-black tracking-widest text-[#2E7D32] uppercase">
                Pro Member
              </span>
            </div>

            <form
              onSubmit={handleProfile((data) => saveProfile(data))}
              noValidate
              className="space-y-4"
            >
              {/* Full Name */}
              <div>
                <FieldLabel>Full Name</FieldLabel>
                <TextInput
                  {...regProfile("name")}
                  type="text"
                  placeholder="Your full name"
                  error={profileErrors.name?.message}
                />
              </div>

              {/* Email (read-only) */}
              <div>
                <FieldLabel>Email Address (Read-Only)</FieldLabel>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#BDBDBD]" />
                  <input
                    type="email"
                    value={user?.email ?? ""}
                    readOnly
                    className="w-full h-11 pl-9 pr-3 rounded-[4px] border border-[#E0E0E0] text-sm text-[#9E9E9E] bg-[#F5F5F5] cursor-not-allowed outline-none"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <FieldLabel>Phone Number</FieldLabel>
                <TextInput
                  {...regProfile("phone")}
                  type="tel"
                  placeholder="+1 (555) 0123-4567"
                  error={profileErrors.phone?.message}
                />
              </div>

              {/* Save */}
              <button
                type="submit"
                disabled={savingProfile || !profileDirty}
                className="w-full h-11 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-50 text-white text-sm font-bold rounded-[6px] transition mt-2"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>

          {/* ── Card 2: Security & Privacy ── */}
          <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#E3F2FD] rounded-[8px] flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-[#1565C0]" />
              </div>
              <div>
                <h2 className="text-base font-black text-[#212121]">
                  Security & Privacy
                </h2>
                <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                  Update Your Password
                </p>
              </div>
            </div>

            <form
              onSubmit={handlePwd((data) => savePwd(data))}
              noValidate
              className="space-y-4"
            >
              {/* Current Password */}
              <div>
                <FieldLabel>Current Password</FieldLabel>
                <TextInput
                  {...regPwd("currentPassword")}
                  type="password"
                  placeholder="••••••••"
                  error={pwdErrors.currentPassword?.message}
                />
              </div>

              {/* New + Confirm side by side */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>New Password</FieldLabel>
                  <TextInput
                    {...regPwd("newPassword")}
                    type="password"
                    placeholder="••••••••"
                    error={pwdErrors.newPassword?.message}
                  />
                </div>
                <div>
                  <FieldLabel>Confirm New Password</FieldLabel>
                  <TextInput
                    {...regPwd("confirmPassword")}
                    type="password"
                    placeholder="••••••••"
                    error={pwdErrors.confirmPassword?.message}
                  />
                </div>
              </div>

              {/* Change Password button */}
              <button
                type="submit"
                disabled={savingPwd}
                className="h-10 px-6 border border-[#E0E0E0] bg-white hover:bg-[#F5F5F5] text-sm font-bold text-[#424242] rounded-[6px] transition disabled:opacity-50"
              >
                {savingPwd ? "Updating..." : "Change Password"}
              </button>
            </form>
          </div>

          {/* ── Card 3: Danger Zone ── */}
          <div className="bg-[#FFF5F5] border border-[#FFCDD2] rounded-[8px] px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-black text-[#C62828]">
                Deactivate Account
              </p>
              <p className="text-xs text-[#757575] mt-0.5">
                Permanently remove your data and membership.
              </p>
            </div>
            <button
              onClick={() =>
                toast.error(
                  "Please contact support to deactivate your account.",
                )
              }
              className="text-[10px] font-black tracking-widest text-[#C62828] hover:text-[#B71C1C] uppercase transition"
            >
              Manage
            </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
