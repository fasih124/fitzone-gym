import { useState } from "react";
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
  UserCircle,
  Pencil,
  ShieldOff,
  Zap,
  Calendar,
  TrendingUp,
  Star,
  MoreVertical,
  X,
  Lightbulb,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import {
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff,
} from "../../api/staff.api";
import { getStaffPerformance } from "../../api/admin.api";

// ── Admin Sidebar ──────────────────────────────────────────────────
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
      className={`fixed top-0 left-0 z-40 h-full w-56 bg-white border-r border-[#E0E0E0]  transform transition-transform duration-300  ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
    >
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
              onClick={() => setSidebarOpen(false)}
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
// ── Add/Edit Staff Modal ───────────────────────────────────────────
function StaffModal({ onClose, editStaff = null }) {
  const qc = useQueryClient();
  const isEdit = !!editStaff;

  const [form, setForm] = useState({
    name: editStaff?.name ?? "",
    email: editStaff?.email ?? "",
    password: "",
    speciality: editStaff?.speciality ?? "",
    bio: editStaff?.bio ?? "",
    phone: editStaff?.phone ?? "",
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const { mutate, isPending } = useMutation({
    mutationFn: isEdit
      ? (data) => updateStaff(editStaff.id, data)
      : (data) => createStaff(data),
    onSuccess: () => {
      toast.success(isEdit ? "Staff updated!" : "Staff member added!");
      qc.invalidateQueries({ queryKey: ["allStaff"] });
      onClose();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message ?? "Operation failed"),
  });

  const handleSubmit = () => {
    if (
      !form.name ||
      !form.email ||
      (!isEdit && !form.password) ||
      !form.speciality
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    mutate(form);
  };

  const labelCls =
    "block text-[10px] font-bold tracking-widest text-[#757575] uppercase mb-1";
  const inputCls =
    "w-full h-10 px-3 rounded-[4px] border border-[#E0E0E0] text-sm text-[#212121] bg-white outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition";

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.16)] w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E0E0E0] sticky top-0 bg-white">
          <h3 className="text-base font-black text-[#212121]">
            {isEdit ? "Edit Staff Member" : "Add Staff Member"}
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <X className="w-4 h-4 text-[#9E9E9E]" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className={labelCls}>Full Name *</label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Ahmed Khan"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="staff@fitzone.com"
              className={inputCls}
              disabled={isEdit}
            />
          </div>
          {!isEdit && (
            <div>
              <label className={labelCls}>Password *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder="Min 8 characters"
                className={inputCls}
              />
            </div>
          )}
          <div>
            <label className={labelCls}>Speciality *</label>
            <input
              value={form.speciality}
              onChange={(e) => set("speciality", e.target.value)}
              placeholder="Personal Trainer"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="0300-1234567"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => set("bio", e.target.value)}
              placeholder="Short bio..."
              rows={3}
              className="w-full px-3 py-2 rounded-[4px] border border-[#E0E0E0] text-sm text-[#212121] bg-white outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 px-5 pb-5">
          <button
            onClick={onClose}
            className="flex-1 h-10 border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#616161] hover:bg-[#F5F5F5] transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="flex-1 h-10 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-60 text-white text-sm font-bold rounded-[6px] transition"
          >
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Staff"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Confirm Deactivate Modal ───────────────────────────────────────
function DeactivateModal({ staff, onConfirm, onClose, isPending }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.16)] w-full max-w-sm p-6">
        <h3 className="text-lg font-black text-[#212121] mb-2">
          Deactivate Staff?
        </h3>
        <p className="text-sm text-[#757575] mb-6">
          <span className="font-bold text-[#212121]">{staff?.name}</span> will
          be deactivated and won't appear in booking flows. This can be reversed
          later.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 h-10 border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#616161] hover:bg-[#F5F5F5] transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 h-10 bg-[#C62828] hover:bg-[#B71C1C] disabled:opacity-60 text-white text-sm font-bold rounded-[6px] transition"
          >
            {isPending ? "Deactivating..." : "Deactivate"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Staff Card ─────────────────────────────────────────────────────
function StaffCard({ staff, perfMap, onEdit, onDeactivate }) {
  const perf = perfMap[staff.id] ?? {};
  const workingDays = staff.workingDays ?? [];
  const dayLabel =
    workingDays.length > 0
      ? workingDays
          .map((d) => d.slice(0, 3).charAt(0).toUpperCase() + d.slice(1, 3))
          .join(", ")
      : "Not set";

  const statusLabel = staff.isActive !== false ? "ACTIVE" : "INACTIVE";
  const statusStyle =
    staff.isActive !== false
      ? "bg-[#E8F5E9] text-[#2E7D32]"
      : "bg-[#F5F5F5] text-[#9E9E9E]";

  return (
    <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        {staff.avatar ? (
          <img
            src={staff.avatar}
            alt={staff.name}
            className="w-16 h-16 rounded-[8px] object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-[8px] bg-[#E3F2FD] flex items-center justify-center flex-shrink-0">
            <span className="text-xl font-black text-[#1565C0]">
              {staff.name?.charAt(0)}
            </span>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-base font-black text-[#212121] leading-tight">
                {staff.name}
              </p>
              <p className="text-sm font-semibold text-[#1565C0] mt-0.5">
                {staff.speciality}
              </p>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest uppercase flex-shrink-0 ${statusStyle}`}
            >
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-[#757575]">
            <Calendar className="w-3.5 h-3.5" />
            Working Days
          </span>
          <span className="font-bold text-[#212121] text-xs">{dayLabel}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-[#757575]">
            <TrendingUp className="w-3.5 h-3.5" />
            Sessions Done
          </span>
          <span className="font-bold text-[#212121]">
            {(perf.total ?? 0).toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-[#757575]">
            <Star className="w-3.5 h-3.5" />
            Client Rating
          </span>
          <span className="font-bold text-[#212121]">
            {staff.rating?.toFixed(1) ?? "—"}
            <span className="text-amber-400 ml-1">★</span>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onEdit(staff)}
          className="flex-1 flex items-center justify-center gap-1.5 h-9 border border-[#E0E0E0] rounded-[6px] text-sm font-bold text-[#424242] hover:bg-[#F5F5F5] transition"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
        <button
          onClick={() => onDeactivate(staff)}
          className="flex-1 flex items-center justify-center gap-1.5 h-9 border border-[#E0E0E0] rounded-[6px] text-sm font-bold text-[#616161] hover:bg-[#FFF5F5] hover:text-[#C62828] hover:border-[#FFCDD2] transition"
        >
          <ShieldOff className="w-3.5 h-3.5" />
          Deactivate
        </button>
      </div>
    </div>
  );
}

// ── Add Staff CTA Card ─────────────────────────────────────────────
function AddStaffCard({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="border-2 border-dashed border-[#E0E0E0] rounded-[8px] p-5 flex flex-col items-center justify-center gap-2 hover:border-[#1565C0] hover:bg-[#F8FAFF] transition min-h-[220px] w-full"
    >
      <div className="w-12 h-12 bg-[#F5F5F5] rounded-full flex items-center justify-center">
        <Users className="w-6 h-6 text-[#BDBDBD]" />
      </div>
      <p className="text-base font-bold text-[#212121]">Add New Staff</p>
      <p className="text-xs text-[#9E9E9E]">Expand your training force</p>
    </button>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function AdminStaff() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deactivating, setDeactivating] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All Roles");

  // Fetch staff
  const { data: staffData } = useQuery({
    queryKey: ["allStaff", user?.businessId],
    queryFn: () => getStaff({ businessId: user?.businessId }),
  });

  // Fetch performance for stats overlay
  const { data: perfData } = useQuery({
    queryKey: ["staffPerformance"],
    queryFn: getStaffPerformance,
  });

  const staffList = staffData?.data?.staff ?? [];
  const performance = perfData?.data?.performance ?? [];

  // Build perf map by staffId
  const perfMap = performance.reduce((acc, p) => {
    acc[p.staffId] = p;
    return acc;
  }, {});

  // Role filter tabs (derived from data)
  const specialities = [
    ...new Set(staffList.map((s) => s.speciality).filter(Boolean)),
  ];
  const filterTabs = ["All Roles", ...specialities];

  const filtered =
    activeFilter === "All Roles"
      ? staffList
      : staffList.filter((s) => s.speciality === activeFilter);

  // Overall stats
  const totalStaff = staffList.length;
  const avgRating =
    staffList.length > 0
      ? (
          staffList.reduce((s, st) => s + (st.rating ?? 0), 0) /
          staffList.length
        ).toFixed(1)
      : "—";
  const totalSessions = performance.reduce((s, p) => s + (p.total ?? 0), 0);

  // Deactivate mutation
  const { mutate: deactivateMutate, isPending: deactivating_ } = useMutation({
    mutationFn: (id) => deleteStaff(id),
    onSuccess: () => {
      toast.success("Staff member deactivated.");
      qc.invalidateQueries({ queryKey: ["allStaff"] });
      setDeactivating(null);
    },
    onError: () => toast.error("Could not deactivate. Try again."),
  });

  const handleEdit = (staff) => {
    setEditingStaff(staff);
    setModalOpen(true);
  };
  const handleAdd = () => {
    setEditingStaff(null);
    setModalOpen(true);
  };
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      <AdminSidebar
        user={user}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex-1 md:ml-56 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-[#E0E0E0] px-6 py-3 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2"
          >
            ☰
          </button>
          {sidebarOpen && (
            <div
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/30 z-30 md:hidden"
            />
          )}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BDBDBD]" />
            <input
              placeholder="Search staff, schedules, or roles..."
              className="w-full h-9 pl-9 pr-4 rounded-[6px] border border-[#E0E0E0] text-sm bg-[#F5F5F5] outline-none focus:border-[#1565C0] focus:bg-white transition"
            />
          </div>
          <div className="flex-1" />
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
        </header>

        <div className="flex-1 p-6 space-y-6">
          {/* Page heading */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-black text-[#212121]">
                Staff Management
              </h1>
              <p className="text-sm text-[#757575] mt-1 max-w-lg">
                Oversee your elite training team, monitor performance metrics,
                and manage shift rosters for the FitZone ecosystem.
              </p>
            </div>
            <button
              onClick={handleAdd}
              className="flex items-center   h-10 px-2 sm:px-5 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Staff Member
            </button>
          </div>

          {/* Stat pills */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {
                icon: Users,
                iconBg: "#E3F2FD",
                iconColor: "#1565C0",
                label: "Total Staff",
                value: totalStaff,
              },
              {
                icon: Calendar,
                iconBg: "#FFF3E0",
                iconColor: "#E65100",
                label: "On Duty Today",
                value: Math.ceil(totalStaff * 0.5),
              },
              {
                icon: Star,
                iconBg: "#FFFDE7",
                iconColor: "#F9A825",
                label: "Avg. Rating",
                value: avgRating,
              },
              {
                icon: TrendingUp,
                iconBg: "#E3F2FD",
                iconColor: "#1565C0",
                label: "Sessions/Week",
                value: totalSessions,
              },
            ].map(({ icon: Icon, iconBg, iconColor, label, value }) => (
              <div
                key={label}
                className="bg-white rounded-[8px] border border-[#E0E0E0] px-4 py-3 flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-[8px] flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: iconBg }}
                >
                  <Icon className="w-5 h-5" style={{ color: iconColor }} />
                </div>
                <div>
                  <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase">
                    {label}
                  </p>
                  <p className="text-2xl font-black text-[#212121]">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Role filter tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            {filterTabs.slice(0, 6).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition border ${
                  activeFilter === tab
                    ? "bg-[#E3F2FD] text-[#1565C0] border-[#BBDEFB]"
                    : "bg-white text-[#616161] border-[#E0E0E0] hover:border-[#BDBDBD]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Staff grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((staff) => (
              <StaffCard
                key={staff.id}
                staff={staff}
                perfMap={perfMap}
                onEdit={handleEdit}
                onDeactivate={setDeactivating}
              />
            ))}
            <AddStaffCard onClick={handleAdd} />
          </div>

          {/* Bottom section */}
          <div className="grid lg:grid-cols-[1fr_340px] gap-4">
            {/* Roster Distribution */}
            <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-black text-[#212121]">
                    Roster Distribution
                  </h3>
                  <p className="text-xs text-[#9E9E9E] mt-0.5">
                    Class coverage across peak hours
                  </p>
                </div>
                <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition">
                  <MoreVertical className="w-4 h-4 text-[#9E9E9E]" />
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Morning", pct: 75, color: "#1565C0" },
                  { label: "Afternoon", pct: 50, color: "#1565C0" },
                  { label: "Evening", pct: 92, color: "#C62828" },
                ].map(({ label, pct, color }) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase w-20 flex-shrink-0">
                      {label}
                    </span>
                    <div className="flex-1 h-2.5 bg-[#F0F0F0] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="text-sm font-bold text-[#212121] w-10 text-right flex-shrink-0">
                      {pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI tip card */}
            <div className="bg-[#1565C0] rounded-[8px] p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[#90CAF9]" />
                <span className="text-[10px] font-black tracking-widest text-[#90CAF9] uppercase">
                  AI Insight
                </span>
              </div>
              <h3 className="text-lg font-black text-white">
                Optimized Scheduling
              </h3>
              <p className="text-sm text-[#BBDEFB] leading-relaxed flex-1">
                Our AI suggests increasing Yoga staff during Thursday evenings
                to meet the 15% surge in member demand.
              </p>
              <button className="h-9 bg-white hover:bg-[#F5F5F5] text-[#1565C0] text-sm font-bold rounded-[6px] transition">
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <StaffModal
          onClose={() => {
            setModalOpen(false);
            setEditingStaff(null);
          }}
          editStaff={editingStaff}
        />
      )}

      {/* Deactivate Confirm Modal */}
      {deactivating && (
        <DeactivateModal
          staff={deactivating}
          onConfirm={() => deactivateMutate(deactivating.id)}
          onClose={() => setDeactivating(null)}
          isPending={deactivating_}
        />
      )}
    </div>
  );
}
