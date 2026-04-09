import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  UserCheck,
  BarChart2,
  Settings,
  LogOut,
  HelpCircle,
  Bell,
  Mail,
  Search,
  Plus,
  Building2,
  Clock,
  BookMarked,
  BellRing,
  Lock,
  Upload,
  X,
  MessageSquare,
  Check,
  Zap,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import { getSettings, updateSettings } from "../../api/admin.api";

// ── Sidebar ────────────────────────────────────────────────────────
function AdminSidebar({ onLogout, sidebarOpen, setSidebarOpen }) {
  const path = window.location.pathname;

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", to: "/admin/dashboard" },
    { icon: BookOpen, label: "Bookings", to: "/admin/bookings" },
    { icon: Users, label: "Staff", to: "/admin/staff" },
    { icon: UserCheck, label: "Customers", to: "/admin/customers" },
    { icon: BarChart2, label: "Analytics", to: "/admin/analytics" },
    { icon: Settings, label: "Settings", to: "/admin/settings" },
  ];

  return (
    <aside
      className={`  fixed top-0 left-0 z-40 h-full w-56 bg-white border-r border-[#E0E0E0]
  transform transition-transform duration-300 -translate-x-full ${
    sidebarOpen ? "translate-x-0" : "-translate-x-full"
  } md:translate-x-0`}
    >
      <button
        onClick={() => setSidebarOpen(false)}
        className="md:hidden absolute top-4 right-4"
      >
        ✕
      </button>
      {/* Logo */}
      <div className="px-4 pt-5 pb-4 border-b border-[#F0F0F0] flex items-center gap-2.5">
        <div className="w-9 h-9 bg-[#1565C0] rounded-[8px] flex items-center justify-center flex-shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-black text-[#212121] leading-none">
            FitZone Admin
          </p>
          <p className="text-[9px] font-bold tracking-widest text-[#9E9E9E] uppercase mt-0.5">
            Elite Management
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ icon: Icon, label, to }) => {
          const isActive = path === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-semibold transition relative ${
                isActive
                  ? "bg-[#E3F2FD] text-[#1565C0]"
                  : "text-[#616161] hover:bg-[#F5F5F5] hover:text-[#212121]"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1 bottom-1 w-0.5 bg-[#1565C0] rounded-r" />
              )}
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* New Booking */}
      <div className="px-3 pb-4">
        <Link
          to="/admin/bookings"
          className="w-full h-10 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          New Booking
        </Link>
      </div>

      {/* Bottom */}
      <div className="px-3 pb-5 border-t border-[#F0F0F0] pt-3 space-y-0.5">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-sm text-[#616161] hover:bg-[#FFF5F5] hover:text-[#C62828] transition"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  );
}

// ── Toggle Switch ──────────────────────────────────────────────────
function Toggle({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
        disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
      } ${checked ? "bg-[#1565C0]" : "bg-[#E0E0E0]"}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ── Section header ─────────────────────────────────────────────────
function SectionHeader({ title, icon: Icon }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-base font-black text-[#212121]">{title}</h3>
      {Icon && <Icon className="w-5 h-5 text-[#BDBDBD]" />}
    </div>
  );
}

// ── Field label ────────────────────────────────────────────────────
function FieldLabel({ children }) {
  return (
    <label className="block text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-1.5">
      {children}
    </label>
  );
}

// ── Input ──────────────────────────────────────────────────────────
function SettingsInput({ prefix, ...props }) {
  if (prefix)
    return (
      <div className="flex border border-[#E0E0E0] rounded-[4px] overflow-hidden focus-within:border-[#1565C0] focus-within:ring-2 focus-within:ring-[#E3F2FD] transition">
        <span className="px-3 flex items-center bg-[#F5F5F5] text-sm text-[#9E9E9E] border-r border-[#E0E0E0] flex-shrink-0">
          {prefix}
        </span>
        <input
          {...props}
          className="flex-1 h-10 px-3 text-sm text-[#212121] bg-white outline-none"
        />
      </div>
    );
  return (
    <input
      {...props}
      className="w-full h-10 px-3 rounded-[4px] border border-[#E0E0E0] text-sm text-[#212121] bg-white outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition"
    />
  );
}

// ── Constraint Box ─────────────────────────────────────────────────
function ConstraintBox({ label, value, unit, onChange }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(value);

  useEffect(() => setLocal(value), [value]);

  return (
    <div className="flex-1 bg-[#F9F9F9] border border-[#E0E0E0] rounded-[8px] p-4">
      <p className="text-[9px] font-black tracking-widest text-[#9E9E9E] uppercase mb-2">
        {label}
      </p>
      {editing ? (
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={local}
            min={1}
            onChange={(e) => setLocal(Number(e.target.value))}
            className="w-16 h-8 px-2 rounded-[4px] border border-[#1565C0] text-sm font-black text-[#212121] outline-none"
            autoFocus
          />
          <span className="text-xs text-[#9E9E9E]">{unit}</span>
          <button
            onClick={() => {
              onChange(local);
              setEditing(false);
            }}
            className="w-6 h-6 bg-[#1565C0] rounded flex items-center justify-center"
          >
            <Check className="w-3 h-3 text-white" />
          </button>
          <button
            onClick={() => {
              setLocal(value);
              setEditing(false);
            }}
            className="w-6 h-6 bg-[#F5F5F5] rounded flex items-center justify-center"
          >
            <X className="w-3 h-3 text-[#9E9E9E]" />
          </button>
        </div>
      ) : (
        <div className="flex items-end justify-between">
          <div>
            <span className="text-2xl font-black text-[#212121]">{value}</span>
            <span className="text-sm text-[#9E9E9E] ml-1">{unit}</span>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#E0E0E0] transition"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9E9E9E"
              strokeWidth="2.5"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

// ── Notification Row ───────────────────────────────────────────────
function NotificationRow({
  icon: Icon,
  iconBg,
  iconColor,
  title,
  sub,
  checked,
  onChange,
  disabled,
}) {
  return (
    <div className=" flex items-start sm:items-center gap-4  py-4 border-b border-[#F5F5F5] last:border-b-0">
      <div
        className="w-10 h-10 rounded-[8px] flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        <Icon className="w-5 h-5" style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#212121]">{title}</p>
        <p className="text-xs text-[#9E9E9E] mt-0.5">{sub}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  );
}

// ── TABS ───────────────────────────────────────────────────────────
const TABS = [
  { id: "profile", label: "Business Profile" },
  { id: "hours", label: "Working Hours" },
  { id: "rules", label: "Booking Rules" },
  { id: "notifications", label: "Notifications" },
];

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

// ── Main Page ──────────────────────────────────────────────────────
export default function AdminSettings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("profile");
  const [isDirty, setIsDirty] = useState(false);

  // Local form state
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    website: "",
    description: "",
    workingHours: {
      openTime: "08:00",
      closeTime: "20:00",
      workingDays: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ],
    },
    bookingRules: {
      minAdvanceHours: 2,
      maxAdvanceDays: 14,
      cancellationHours: 4,
    },
    notificationSettings: {
      sendEmailConfirmation: true,
      sendEmailReminder: true,
      reminderHoursBefore: 24,
    },
    // UI-only extras
    waitlistEnabled: true,
    noShowPenalties: false,
    smsAlerts: false,
  });

  // Fetch settings
  const { data, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  });

  useEffect(() => {
    if (data?.data?.business) {
      const b = data.data.business;
      setForm((prev) => ({
        ...prev,
        name: b.name ?? "",
        email: b.email ?? "",
        phone: b.phone ?? "",
        address: b.address ?? "",
        workingHours: b.workingHours ?? prev.workingHours,
        bookingRules: b.bookingRules ?? prev.bookingRules,
        notificationSettings:
          b.notificationSettings ?? prev.notificationSettings,
      }));
    }
  }, [data]);

  const set = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setIsDirty(true);
  };

  const setNested = (section, key, val) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: val },
    }));
    setIsDirty(true);
  };

  // Save mutation
  const { mutate: save, isPending: saving } = useMutation({
    mutationFn: () =>
      updateSettings({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        workingHours: form.workingHours,
        bookingRules: form.bookingRules,
        notificationSettings: form.notificationSettings,
      }),
    onSuccess: () => {
      toast.success("Settings saved successfully!");
      setIsDirty(false);
      qc.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: () => toast.error("Failed to save settings."),
  });

  const handleDiscard = () => {
    if (data?.data?.business) {
      const b = data.data.business;
      setForm((prev) => ({
        ...prev,
        name: b.name ?? "",
        email: b.email ?? "",
        phone: b.phone ?? "",
        address: b.address ?? "",
        workingHours: b.workingHours ?? prev.workingHours,
        bookingRules: b.bookingRules ?? prev.bookingRules,
        notificationSettings:
          b.notificationSettings ?? prev.notificationSettings,
      }));
      setIsDirty(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleWorkingDay = (day) => {
    const days = form.workingHours.workingDays;
    const next = days.includes(day)
      ? days.filter((d) => d !== day)
      : [...days, day];
    setNested("workingHours", "workingDays", next);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1565C0] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      <AdminSidebar
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex-1 md:ml-56 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-[#E0E0E0] px-4 md:px-6 py-3 flex items-center gap-3 md:gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2"
          >
            ☰
          </button>
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/40 z-40 md:hidden" />
          )}
          <div className="relative flex-1 max-w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BDBDBD]" />
            <input
              placeholder="Search settings..."
              className="w-full h-9 pl-9 pr-4 rounded-[6px] border border-[#E0E0E0] text-sm bg-[#F5F5F5] outline-none focus:border-[#1565C0] focus:bg-white transition"
            />
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 pl-3 border-l border-[#E0E0E0]">
                <div className="text-right">
                  <p className="text-sm font-bold text-[#212121] leading-none">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-[#9E9E9E] mt-0.5">
                    Head Administrator
                  </p>
                </div>
                <div className="w-9 h-9 bg-[#E65100] rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-black text-sm">
                    {user?.name?.charAt(0) ?? "A"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-6 pb-24">
          {/* Page heading */}
          <div className="mb-6">
            <h1 className="text-2xl font-black text-[#212121]">
              Admin Settings
            </h1>
            <p className="text-sm text-[#757575] mt-1">
              Configure your global gym preferences, operational hours, and
              system rules.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex overflow-x-auto border-b border-[#E0E0E0] mb-6">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 text-sm font-bold transition border-b-2 -mb-px ${
                  activeTab === tab.id
                    ? "text-[#1565C0] border-[#1565C0]"
                    : "text-[#9E9E9E] border-transparent hover:text-[#616161]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── TAB: Business Profile ── */}
          {activeTab === "profile" && (
            <div className="max-w-2xl space-y-6">
              <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-black text-[#212121]">
                    Business Profile
                  </h3>
                  <span className="px-2.5 py-1 bg-[#E3F2FD] text-[#1565C0] text-[9px] font-black tracking-widest rounded uppercase">
                    Public Info
                  </span>
                </div>

                {/* Logo upload */}
                <div className="flex items-start gap-4 mb-6 pb-6 border-b border-[#F5F5F5]">
                  <div className="w-20 h-20 bg-[#F5F5F5] border border-[#E0E0E0] rounded-[8px] flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-8 h-8 text-[#BDBDBD]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#212121] mb-0.5">
                      Brand Identity
                    </p>
                    <p className="text-xs text-[#9E9E9E] mb-3">
                      Upload your gym logo. Recommended 512×512px.
                    </p>
                    <div className="flex gap-2">
                      <button className="flex items-center gap-1.5 h-8 px-3 bg-[#1565C0] hover:bg-[#1152a3] text-white text-xs font-bold rounded-[4px] transition">
                        <Upload className="w-3 h-3" />
                        Replace
                      </button>
                      <button className="flex items-center gap-1.5 h-8 px-3 border border-[#E0E0E0] text-xs font-bold text-[#616161] rounded-[4px] hover:bg-[#F5F5F5] transition">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                {/* Fields */}
                <div className="space-y-4">
                  <div>
                    <FieldLabel>Business Name</FieldLabel>
                    <SettingsInput
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      placeholder="FitZone Elite Downtown"
                    />
                  </div>
                  <div>
                    <FieldLabel>Email</FieldLabel>
                    <SettingsInput
                      type="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder="info@fitzone.com"
                    />
                  </div>
                  <div>
                    <FieldLabel>Phone</FieldLabel>
                    <SettingsInput
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="0300-1234567"
                    />
                  </div>
                  <div>
                    <FieldLabel>Official Website</FieldLabel>
                    <SettingsInput
                      prefix="https://"
                      value={form.website}
                      onChange={(e) => set("website", e.target.value)}
                      placeholder="fitzone-elite.com"
                    />
                  </div>
                  <div>
                    <FieldLabel>Address</FieldLabel>
                    <SettingsInput
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      placeholder="Main Boulevard, Lahore"
                    />
                  </div>
                  <div>
                    <FieldLabel>Gym Description</FieldLabel>
                    <textarea
                      value={form.description}
                      onChange={(e) => {
                        set("description", e.target.value);
                      }}
                      rows={3}
                      placeholder="Describe your gym..."
                      className="w-full px-3 py-2.5 rounded-[4px] border border-[#E0E0E0] text-sm text-[#212121] bg-white outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: Working Hours ── */}
          {activeTab === "hours" && (
            <div className="max-w-2xl space-y-5">
              <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-6">
                <SectionHeader title="Working Hours" icon={Clock} />

                {/* Open / Close time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <FieldLabel>Open Time</FieldLabel>
                    <input
                      type="time"
                      value={form.workingHours.openTime}
                      onChange={(e) =>
                        setNested("workingHours", "openTime", e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#E0E0E0] text-sm text-[#212121] outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition"
                    />
                  </div>
                  <div>
                    <FieldLabel>Close Time</FieldLabel>
                    <input
                      type="time"
                      value={form.workingHours.closeTime}
                      onChange={(e) =>
                        setNested("workingHours", "closeTime", e.target.value)
                      }
                      className="w-full h-10 px-3 rounded-[4px] border border-[#E0E0E0] text-sm text-[#212121] outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition"
                    />
                  </div>
                </div>

                {/* Working days */}
                <div>
                  <FieldLabel>Working Days</FieldLabel>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {DAYS.map((day) => {
                      const isOn = form.workingHours.workingDays.includes(day);
                      return (
                        <button
                          key={day}
                          onClick={() => toggleWorkingDay(day)}
                          className={`px-4 py-2 rounded-full text-xs font-bold transition border ${
                            isOn
                              ? "bg-[#1565C0] text-white border-[#1565C0]"
                              : "bg-white text-[#757575] border-[#E0E0E0] hover:border-[#BDBDBD]"
                          }`}
                        >
                          {day.charAt(0).toUpperCase() + day.slice(1, 3)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: Booking Rules ── */}
          {activeTab === "rules" && (
            <div className="max-w-2xl space-y-5">
              {/* Booking Constraints */}
              <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-6">
                <SectionHeader title="Booking Constraints" icon={Lock} />
                <div className="flex gap-4 mb-5">
                  <ConstraintBox
                    label="Min Advance Hours"
                    value={form.bookingRules.minAdvanceHours}
                    unit="Hours"
                    onChange={(val) =>
                      setNested("bookingRules", "minAdvanceHours", val)
                    }
                  />
                  <ConstraintBox
                    label="Max Advance Booking"
                    value={form.bookingRules.maxAdvanceDays}
                    unit="Days"
                    onChange={(val) =>
                      setNested("bookingRules", "maxAdvanceDays", val)
                    }
                  />
                  <ConstraintBox
                    label="Cancellation Window"
                    value={form.bookingRules.cancellationHours}
                    unit="Hours"
                    onChange={(val) =>
                      setNested("bookingRules", "cancellationHours", val)
                    }
                  />
                </div>

                {/* Toggles */}
                <div className="space-y-0 divide-y divide-[#F5F5F5]">
                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-bold text-[#212121]">
                        Waitlist Management
                      </p>
                      <p className="text-xs text-[#9E9E9E] mt-0.5">
                        Automatically fill spots from waitlist on cancellation.
                      </p>
                    </div>
                    <Toggle
                      checked={form.waitlistEnabled}
                      onChange={(val) => set("waitlistEnabled", val)}
                    />
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-bold text-[#212121]">
                        No-Show Penalties
                      </p>
                      <p className="text-xs text-[#9E9E9E] mt-0.5">
                        Apply automatic credit deduction for no-shows.
                      </p>
                    </div>
                    <Toggle
                      checked={form.noShowPenalties}
                      onChange={(val) => set("noShowPenalties", val)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB: Notifications ── */}
          {activeTab === "notifications" && (
            <div className="max-w-2xl">
              <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-6">
                <SectionHeader title="System Notifications" icon={BellRing} />
                <div className="divide-y divide-[#F5F5F5]">
                  <NotificationRow
                    icon={Mail}
                    iconBg="#E3F2FD"
                    iconColor="#1565C0"
                    title="Booking Confirmation"
                    sub="Send email immediately after a successful booking."
                    checked={form.notificationSettings.sendEmailConfirmation}
                    onChange={(val) =>
                      setNested(
                        "notificationSettings",
                        "sendEmailConfirmation",
                        val,
                      )
                    }
                  />
                  <NotificationRow
                    icon={Clock}
                    iconBg="#FFF3E0"
                    iconColor="#E65100"
                    title="Session Reminders"
                    sub={`Send push notification ${form.notificationSettings.reminderHoursBefore}h before class starts.`}
                    checked={form.notificationSettings.sendEmailReminder}
                    onChange={(val) =>
                      setNested(
                        "notificationSettings",
                        "sendEmailReminder",
                        val,
                      )
                    }
                  />
                  <NotificationRow
                    icon={MessageSquare}
                    iconBg="#F5F5F5"
                    iconColor="#9E9E9E"
                    title="SMS Alerts"
                    sub="Standard carrier rates apply. (Disabled)"
                    checked={form.smsAlerts}
                    onChange={(val) => set("smsAlerts", val)}
                    disabled
                  />
                </div>

                {/* Reminder hours */}
                {form.notificationSettings.sendEmailReminder && (
                  <div className="mt-5 pt-5 border-t border-[#F5F5F5]">
                    <FieldLabel>Reminder Hours Before</FieldLabel>
                    <div className="flex gap-2 mt-2">
                      {[1, 2, 6, 12, 24, 48].map((h) => (
                        <button
                          key={h}
                          onClick={() =>
                            setNested(
                              "notificationSettings",
                              "reminderHoursBefore",
                              h,
                            )
                          }
                          className={`px-3 py-1.5 rounded-[4px] text-xs font-bold border transition ${
                            form.notificationSettings.reminderHoursBefore === h
                              ? "bg-[#1565C0] text-white border-[#1565C0]"
                              : "bg-white text-[#757575] border-[#E0E0E0] hover:border-[#BDBDBD]"
                          }`}
                        >
                          {h}h
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Sticky bottom bar ── */}
        <div
          className="
  fixed bottom-0 left-0 md:left-56 right-0
  px-4 md:px-6 py-3 md:py-4
  flex flex-col sm:flex-row gap-2 sm:gap-3
  items-stretch sm:items-center sm:justify-end
  bg-white border-t border-[#E0E0E0] z-30
"
        >
          <button
            onClick={handleDiscard}
            disabled={!isDirty || saving}
            className="w-full sm:w-auto h-10 px-5 bg-[#F5F5F5] hover:bg-[#EEEEEE] disabled:opacity-40 text-sm font-semibold text-[#616161] rounded-[6px] transition"
          >
            Discard Changes
          </button>
          <button
            onClick={() => save()}
            disabled={!isDirty || saving}
            className="flex items-center gap-2 h-10 px-6 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-50 text-white text-sm font-bold rounded-[6px] transition"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Global Settings
          </button>
        </div>
      </div>
    </div>
  );
}
