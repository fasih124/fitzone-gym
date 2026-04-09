import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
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
  Zap,
  Download,
  MoreVertical,
  X,
  Filter,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import {
  getAdminAppointments,
  createWalkIn,
  exportCSV,
} from "../../api/admin.api";
import { getStaff } from "../../api/staff.api";
import { formatTime, formatCurrency } from "../../utils/formatters";

// ── Reuse AdminSidebar ─────────────────────────────────────────────
function AdminSidebar({ onLogout, open, setOpen }) {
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
      className={`
    fixed top-0 left-0 z-50 h-full w-56 bg-white border-r border-[#E0E0E0] flex flex-col
    transform transition-transform duration-300
    ${open ? "translate-x-0" : "-translate-x-full"}
    lg:translate-x-0
  `}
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

// ── Status Badge ───────────────────────────────────────────────────
const STATUS_STYLES = {
  confirmed: { dot: "#2E7D32", bg: "#E8F5E9", text: "#2E7D32" },
  pending: { dot: "#E65100", bg: "#FFF3E0", text: "#E65100" },
  cancelled: { dot: "#C62828", bg: "#FFEBEE", text: "#C62828" },
  completed: { dot: "#1565C0", bg: "#E3F2FD", text: "#1565C0" },
  "no-show": { dot: "#E65100", bg: "#FFF3E0", text: "#E65100" },
};
function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  return (
    <span
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: s.dot }}
      />
      {status === "no-show" ? "No Show" : status}
    </span>
  );
}

// ── Service Pill ───────────────────────────────────────────────────
const SERVICE_COLORS = [
  { bg: "#FFF3E0", text: "#E65100" },
  { bg: "#E3F2FD", text: "#1565C0" },
  { bg: "#E8F5E9", text: "#2E7D32" },
  { bg: "#EDE7F6", text: "#4527A0" },
];
function ServicePill({ name, idx = 0 }) {
  const c = SERVICE_COLORS[idx % SERVICE_COLORS.length];
  return (
    <span
      className="px-2.5 py-1 rounded-[4px] text-xs font-bold"
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {name}
    </span>
  );
}

// ── Avatar Initials ────────────────────────────────────────────────
const AVATAR_COLORS = [
  "#1565C0",
  "#2E7D32",
  "#C62828",
  "#E65100",
  "#4527A0",
  "#00695C",
];
function Avatar({ name, idx = 0 }) {
  const initials =
    name
      ?.split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("") ?? "?";
  const bg = AVATAR_COLORS[idx % AVATAR_COLORS.length];
  return (
    <div
      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-black"
      style={{ backgroundColor: bg }}
    >
      {initials}
    </div>
  );
}

// ── Walk-in Modal ──────────────────────────────────────────────────
function WalkInModal({ onClose, staffList }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    staffId: "",
    date: format(new Date(), "yyyy-MM-dd"),
    startTime: "",
    endTime: "",
    reason: "",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createWalkIn,
    onSuccess: () => {
      toast.success("Walk-in appointment created!");
      qc.invalidateQueries({ queryKey: ["adminAppointments"] });
      onClose();
    },
    onError: (err) =>
      toast.error(err.response?.data?.message ?? "Failed to create walk-in"),
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (
      !form.customerName ||
      !form.staffId ||
      !form.date ||
      !form.startTime ||
      !form.endTime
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
      <div className="bg-white rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.16)] w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E0E0E0]">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#1565C0]" />
            <h3 className="text-base font-black text-[#212121]">New Walk-in</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <X className="w-4 h-4 text-[#9E9E9E]" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Customer name */}
          <div>
            <label className={labelCls}>Customer Name *</label>
            <input
              value={form.customerName}
              onChange={(e) => set("customerName", e.target.value)}
              placeholder="Walk-in Customer"
              className={inputCls}
            />
          </div>

          {/* Phone */}
          <div>
            <label className={labelCls}>Phone (optional)</label>
            <input
              value={form.customerPhone}
              onChange={(e) => set("customerPhone", e.target.value)}
              placeholder="0311-1234567"
              className={inputCls}
            />
          </div>

          {/* Staff */}
          <div>
            <label className={labelCls}>Trainer *</label>
            <select
              value={form.staffId}
              onChange={(e) => set("staffId", e.target.value)}
              className={inputCls}
            >
              <option value="">Select trainer</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className={labelCls}>Date *</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              className={inputCls}
            />
          </div>

          {/* Start + End */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Start Time *</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => set("startTime", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>End Time *</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => set("endTime", e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className={labelCls}>Reason (optional)</label>
            <input
              value={form.reason}
              onChange={(e) => set("reason", e.target.value)}
              placeholder="Drop-in session"
              className={inputCls}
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
            {isPending ? "Creating..." : "Create Walk-in"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 3-dot Row Menu ─────────────────────────────────────────────────
function RowMenu({ apptId }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
      >
        <MoreVertical className="w-4 h-4 text-[#9E9E9E]" />
      </button>
      {open && (
        <div className="absolute right-0 top-9 bg-white border border-[#E0E0E0] rounded-[6px] shadow-[0_4px_16px_rgba(0,0,0,0.12)] z-20 py-1 min-w-[140px]">
          {["View Details", "Mark Complete", "Cancel"].map((action) => (
            <button
              key={action}
              onClick={() => {
                toast(`${action} — coming soon`);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-[#F5F5F5] transition ${
                action === "Cancel" ? "text-[#C62828]" : "text-[#212121]"
              }`}
            >
              {action}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function AdminBookings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    status: "",
    staffId: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 10,
  });
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["adminAppointments", filters],
    queryFn: () => getAdminAppointments(filters),
  });

  const { data: staffData } = useQuery({
    queryKey: ["allStaff", user?.businessId],
    queryFn: () => getStaff({ businessId: user?.businessId }),
  });

  const appointments = data?.data?.appointments ?? [];
  const pagination = data?.data?.pagination ?? {};
  const staffList = staffData?.data?.staff ?? [];

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: 1 }));

  const resetFilters = () =>
    setFilters({
      status: "",
      staffId: "",
      startDate: "",
      endDate: "",
      page: 1,
      limit: 10,
    });

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportCSV(
        filters.startDate || undefined,
        filters.endDate || undefined,
      );
      toast.success("CSV exported!");
    } catch {
      toast.error("Export failed.");
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Bottom stats from current page data
  const todayAppts = appointments.filter((a) => {
    const d = new Date(a.date);
    const t = new Date();
    return d.toDateString() === t.toDateString();
  });
  const noShows = appointments.filter((a) => a.status === "no-show").length;
  const estRevenue = appointments
    .filter((a) => a.status === "confirmed" || a.status === "completed")
    .reduce((s, a) => s + (a.price ?? 0), 0);

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      <AdminSidebar
        onLogout={handleLogout}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
        />
      )}
      <div className="flex-1 lg:ml-56 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-[#E0E0E0] px-6 py-3 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded hover:bg-[#F5F5F5]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BDBDBD]" />
            <input
              placeholder="Search appointments or customers..."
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

        <div className="flex-1 p-4 sm:p-6 pb-32 space-y-5">
          {/* Page heading */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-black text-[#212121]">
                Appointments
              </h1>
              <p className="text-sm text-[#757575] mt-1">
                Manage and monitor all gym session bookings.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex items-center gap-2 h-10 px-4 bg-white border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#424242] hover:bg-[#F5F5F5] transition disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                {exporting ? "Exporting..." : "Export CSV"}
              </button>
              <button
                onClick={() => setWalkInOpen(true)}
                className="flex items-center gap-2 h-10 px-4 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition"
              >
                <UserPlus className="w-4 h-4" />
                New Walk-in
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] px-5 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilter("status", e.target.value)}
                  className="h-10 pl-3 pr-8 rounded-[6px] border border-[#E0E0E0] text-sm text-[#212121] bg-white outline-none focus:border-[#1565C0] transition appearance-none min-w-[140px]"
                >
                  <option value="">All Statuses</option>
                  {[
                    "confirmed",
                    "pending",
                    "completed",
                    "cancelled",
                    "no-show",
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Trainer */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
                  Trainer
                </label>
                <select
                  value={filters.staffId}
                  onChange={(e) => setFilter("staffId", e.target.value)}
                  className="h-10 pl-3 pr-8 rounded-[6px] border border-[#E0E0E0] text-sm text-[#212121] bg-white outline-none focus:border-[#1565C0] transition appearance-none min-w-[140px]"
                >
                  <option value="">All Staff</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date range */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest text-[#757575] uppercase mb-1.5">
                  Date Range
                </label>
                <div className="flex items-center gap-2 h-10 px-3 rounded-[6px] border border-[#E0E0E0] bg-white">
                  <Calendar className="w-4 h-4 text-[#9E9E9E] flex-shrink-0" />
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilter("startDate", e.target.value)}
                    className="text-sm text-[#212121] outline-none bg-transparent w-28"
                  />
                  <span className="text-[#9E9E9E] text-sm">–</span>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilter("endDate", e.target.value)}
                    className="text-sm text-[#212121] outline-none bg-transparent w-28"
                  />
                </div>
              </div>

              {/* Reset */}
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-sm font-semibold text-[#1565C0] hover:text-[#1152a3] transition h-10"
              >
                <Filter className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0F0F0] bg-[#FAFAFA]">
                    {[
                      "Date & Time",
                      "Customer",
                      "Trainer",
                      "Service",
                      "Status",
                      "Price",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-3 sm:px-4 py-3 text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F5F5]">
                  {isLoading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(7)].map((_, j) => (
                          <td key={j} className="px-4 py-4">
                            <div className="h-4 bg-[#F0F0F0] rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : appointments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-12 text-center text-sm text-[#9E9E9E]"
                      >
                        No appointments found.
                      </td>
                    </tr>
                  ) : (
                    appointments.map((appt, i) => (
                      <tr
                        key={appt._id}
                        className="hover:bg-[#FAFAFA] transition"
                      >
                        {/* Date & Time */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="text-sm font-bold text-[#212121]">
                            {format(new Date(appt.date), "MMM d, yyyy")}
                          </p>
                          <p className="text-xs text-[#9E9E9E] mt-0.5">
                            {appt.startTime && formatTime(appt.startTime)}
                            {appt.endTime && ` — ${formatTime(appt.endTime)}`}
                          </p>
                        </td>

                        {/* Customer */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={appt.customerId?.name} idx={i} />
                            <div>
                              <p className="text-sm font-bold text-[#212121]">
                                {appt.customerId?.name ?? "—"}
                              </p>
                              <p className="text-xs text-[#9E9E9E]">
                                {appt.customerId?.email ?? ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Trainer */}
                        <td className="px-4 py-3 text-sm text-[#616161]">
                          {appt.staffId?.speciality ?? "—"}
                        </td>

                        {/* Service */}
                        <td className="px-4 py-3">
                          <ServicePill
                            name={appt.serviceId?.name ?? "Session"}
                            idx={i}
                          />
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <StatusBadge status={appt.status} />
                        </td>

                        {/* Price */}
                        <td className="px-4 py-3 text-sm font-bold text-[#212121] whitespace-nowrap">
                          {appt.price
                            ? `PKR ${appt.price.toLocaleString()}`
                            : "—"}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <RowMenu apptId={appt._id} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.total > 0 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA]">
                <p className="text-sm text-[#757575]">
                  Showing{" "}
                  <span className="font-bold text-[#212121]">
                    {(pagination.page - 1) * pagination.limit + 1}–
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total,
                    )}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-[#212121]">
                    {pagination.total}
                  </span>{" "}
                  bookings
                </p>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: f.page - 1 }))
                    }
                    disabled={!pagination.hasPrev}
                    className="w-8 h-8 flex items-center justify-center rounded border border-[#E0E0E0] hover:bg-[#F5F5F5] disabled:opacity-40 transition"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#616161]" />
                  </button>

                  {/* Page numbers */}
                  {[...Array(Math.min(pagination.totalPages, 5))].map(
                    (_, i) => {
                      const p = i + 1;
                      return (
                        <button
                          key={p}
                          onClick={() => setFilters((f) => ({ ...f, page: p }))}
                          className={`w-8 h-8 flex items-center justify-center rounded border text-sm font-bold transition ${
                            pagination.page === p
                              ? "bg-[#1565C0] border-[#1565C0] text-white"
                              : "border-[#E0E0E0] text-[#616161] hover:bg-[#F5F5F5]"
                          }`}
                        >
                          {p}
                        </button>
                      );
                    },
                  )}

                  {pagination.totalPages > 5 && (
                    <>
                      <span className="text-[#9E9E9E] px-1">...</span>
                      <button
                        onClick={() =>
                          setFilters((f) => ({
                            ...f,
                            page: pagination.totalPages,
                          }))
                        }
                        className="w-8 h-8 flex items-center justify-center rounded border border-[#E0E0E0] text-sm font-bold text-[#616161] hover:bg-[#F5F5F5] transition"
                      >
                        {pagination.totalPages}
                      </button>
                    </>
                  )}

                  <button
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: f.page + 1 }))
                    }
                    disabled={!pagination.hasNext}
                    className="w-8 h-8 flex items-center justify-center rounded border border-[#E0E0E0] hover:bg-[#F5F5F5] disabled:opacity-40 transition"
                  >
                    <ChevronRight className="w-4 h-4 text-[#616161]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Bottom Stats Bar ── */}
        <div className="fixed bottom-0 left-0 lg:left-56 right-0 bg-white border-t border-[#E0E0E0] px-4 sm:px-6 py-3 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 z-20">
          {[
            {
              label: "Total Today",
              value: todayAppts.length,
              sub: "+12%",
              subColor: "#2E7D32",
              borderColor: "#1565C0",
            },
            {
              label: "Utilization",
              value: "88%",
              sub: "Peak Capacity",
              subColor: "#9E9E9E",
              borderColor: "#E65100",
            },
            {
              label: "No Shows",
              value: noShows,
              sub: "-2 today",
              subColor: "#C62828",
              borderColor: "#C62828",
            },
            {
              label: "Est. Revenue",
              value: `PKR ${(estRevenue / 1000).toFixed(1)}k`,
              sub: "Daily total",
              subColor: "#9E9E9E",
              borderColor: "#1565C0",
            },
          ].map(({ label, value, sub, subColor, borderColor }) => (
            <div
              key={label}
              className="flex items-center gap-3 pl-3"
              style={{ borderLeft: `3px solid ${borderColor}` }}
            >
              <div>
                <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase">
                  {label}
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-lg font-black sm:text-xl text-[#212121]">
                    {value}
                  </p>
                  <span
                    className="text-xs font-bold"
                    style={{ color: subColor }}
                  >
                    {sub}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Walk-in Modal */}
      {walkInOpen && (
        <WalkInModal
          onClose={() => setWalkInOpen(false)}
          staffList={staffList}
        />
      )}
    </div>
  );
}
