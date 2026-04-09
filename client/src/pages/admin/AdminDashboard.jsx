import { useQuery } from "@tanstack/react-query";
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
  ExternalLink,
  MoreVertical,
  Calendar,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Clock,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Menu,
  Star,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import { format } from "date-fns";
import useAuth from "../../hooks/useAuth";
import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getAnalyticsBusyHours,
  getStaffPerformance,
} from "../../api/admin.api";
import PageWrapper from "../../components/layout/PageWrapper";
import React from "react";
import { useLocation } from "react-router-dom";

// ── Format hour for X axis ─────────────────────────────────────────
const formatHour = (h) => (h < 12 ? `${h}:00` : `${h === 12 ? 12 : h - 12}:00`);

// ── Trend Badge ────────────────────────────────────────────────────
function TrendBadge({ value }) {
  const isPos = value >= 0;
  return (
    <span
      className={`text-xs font-bold ${isPos ? "text-[#2E7D32]" : "text-[#C62828]"}`}
    >
      {isPos ? "+" : ""}
      {value}%
    </span>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  iconBg,
  iconColor,
  label,
  value,
  trend,
  barColor,
}) {
  return (
    <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 flex flex-col gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      <div className="flex items-start justify-between">
        <div
          className={`w-11 h-11 rounded-[8px] flex items-center justify-center flex-shrink-0`}
          style={{ backgroundColor: iconBg }}
        >
          <Icon className="w-5 h-5" style={{ color: iconColor }} />
        </div>
        <TrendBadge value={trend} />
      </div>
      <div>
        <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-1">
          {label}
        </p>
        <p className="text-3xl font-black text-[#212121]">{value}</p>
      </div>
      {/* Progress bar */}
      <div className="h-1 bg-[#F0F0F0] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: "60%", backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

// ── Status Badge ───────────────────────────────────────────────────
function StatusBadge({ status }) {
  const styles = {
    active: "bg-[#E8F5E9] text-[#2E7D32]",
    inactive: "bg-[#FFEBEE] text-[#C62828]",
  };
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${
        styles[status] ?? styles.active
      }`}
    >
      {status}
    </span>
  );
}

// ── Admin Sidebar ──────────────────────────────────────────────────
function AdminSidebar({ onLogout, open, setOpen }) {
  // const path = window.location.pathname;
  const { pathname } = useLocation();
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
          const isActive = pathname === to;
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

// ── Main Page ──────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: overviewData } = useQuery({
    queryKey: ["analyticsOverview"],
    queryFn: getAnalyticsOverview,
  });
  const { data: trendsData } = useQuery({
    queryKey: ["analyticsTrends"],
    queryFn: getAnalyticsTrends,
  });
  const { data: busyData } = useQuery({
    queryKey: ["analyticsBusyHours"],
    queryFn: getAnalyticsBusyHours,
  });
  const { data: perfData } = useQuery({
    queryKey: ["staffPerformance"],
    queryFn: getStaffPerformance,
  });

  const overview = overviewData?.data ?? {};
  const trends = trendsData?.data?.trends ?? [];
  const busyHours = busyData?.data?.busyHours ?? [];
  const performance = perfData?.data?.performance ?? [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const statCards = [
    {
      icon: Clock,
      iconBg: "#E3F2FD",
      iconColor: "#1565C0",
      label: "Today's Sessions",
      value: overview.today ?? 0,
      trend: 12,
      barColor: "#1565C0",
    },
    {
      icon: Calendar,
      iconBg: "#F5F5F5",
      iconColor: "#616161",
      label: "This Month",
      value: (overview.thisMonth ?? 0).toLocaleString(),
      trend: 4,
      barColor: "#616161",
    },
    {
      icon: Users,
      iconBg: "#FFF3E0",
      iconColor: "#E65100",
      label: "Total Customers",
      value: (overview.totalCustomers ?? 0).toLocaleString(),
      trend: -2,
      barColor: "#C62828",
    },
    {
      icon: CreditCard,
      iconBg: "#E3F2FD",
      iconColor: "#1565C0",
      label: "Revenue PKR",
      value: overview.revenueThisMonth
        ? `${(overview.revenueThisMonth / 1_000_000).toFixed(1)}M`
        : "0",
      trend: 18,
      barColor: "#1565C0",
    },
  ];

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
        {/* ── Top Header ── */}
        <header className="bg-white border-b border-[#E0E0E0] px-6 py-3 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded hover:bg-[#F5F5F5]"
          >
            <Menu className="w-5 h-5" />
          </button>
          {/* Search */}
          <div className="relative flex-1 max-w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BDBDBD]" />
            <input
              placeholder="Search appointments, staff or members..."
              className="w-full h-9 pl-9 pr-4 rounded-[6px] border border-[#E0E0E0] text-sm bg-[#F5F5F5] outline-none focus:border-[#1565C0] focus:bg-white transition"
            />
          </div>

          <div className="flex-1" />

          {/* Icons + user */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 pl-3 border-l border-[#E0E0E0]">
              <div className="hidden sm:block text-right">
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

        {/* ── Body ── */}
        <div className="flex-1 p-4 sm:p-6 space-y-6">
          {/* Page heading */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
            <div>
              <h1 className="text-2xl font-black text-[#212121]">
                Dashboard Overview
              </h1>
              <p className="text-sm text-[#757575] mt-0.5">
                Real-time performance metrics and architectural insights.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex flex-wrap items-center gap-2 sm:gap-3     h-9 px-4 bg-white border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#424242] hover:bg-[#F5F5F5] transition">
                <Calendar className="w-4 h-4" />
                Last 30 Days
              </button>
              <button className="flex flex-wrap items-center gap-2 sm:gap-3 h-9 px-4 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition">
                Export PDF
              </button>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Line chart */}
            <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
              <div className="flex items-start justify-between mb-1">
                <div>
                  <h3 className="text-base font-black text-[#212121]">
                    Appointments Last 30 Days
                  </h3>
                  <p className="text-xs text-[#9E9E9E]">
                    Daily frequency distribution
                  </p>
                </div>
                <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition">
                  <MoreVertical className="w-4 h-4 text-[#9E9E9E]" />
                </button>
              </div>
              <div className="h-40 sm:h-52 mt-4">
                {trends.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-sm text-[#BDBDBD]">No data yet</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trends}
                      margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
                    >
                      <defs>
                        <linearGradient
                          id="blueGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#1565C0"
                            stopOpacity={0.15}
                          />
                          <stop
                            offset="95%"
                            stopColor="#1565C0"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" />
                      <XAxis
                        dataKey="_id"
                        tick={{ fontSize: 10, fill: "#9E9E9E" }}
                        tickFormatter={(v) => format(new Date(v), "MMM dd")}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#9E9E9E" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid #E0E0E0",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                        labelFormatter={(v) =>
                          format(new Date(v), "MMM d, yyyy")
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#1565C0"
                        strokeWidth={2.5}
                        fill="url(#blueGrad)"
                        dot={false}
                        activeDot={{ r: 4, fill: "#1565C0" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Bar chart */}
            <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
              <div className="flex items-start justify-between mb-1">
                <div>
                  <h3 className="text-base font-black text-[#212121]">
                    Peak Booking Hours
                  </h3>
                  <p className="text-xs text-[#9E9E9E]">
                    Class occupancy rates by time slot
                  </p>
                </div>
                <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition">
                  <MoreVertical className="w-4 h-4 text-[#9E9E9E]" />
                </button>
              </div>
              <div className="h-40 sm:h-52 mt-4">
                {busyHours.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-sm text-[#BDBDBD]">No data yet</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={busyHours}
                      margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#F5F5F5"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="hour"
                        tick={{ fontSize: 10, fill: "#9E9E9E" }}
                        tickFormatter={formatHour}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#9E9E9E" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid #E0E0E0",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                        labelFormatter={(v) => `${formatHour(v)}`}
                      />
                      <Bar
                        dataKey="count"
                        fill="#BBDEFB"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Staff Performance Table */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0F0F0]">
              <div>
                <h3 className="text-base font-black text-[#212121]">
                  Staff Performance Matrix
                </h3>
                <p className="text-xs text-[#9E9E9E] mt-0.5">
                  Monthly completion rates and member feedback
                </p>
              </div>
              <Link
                to="/admin/analytics"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#1565C0] hover:text-[#1152a3] transition"
              >
                View Detailed Report
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F5F5F5]">
                    {[
                      "Instructor",
                      "Specialization",
                      "Completion Rate",
                      "Satisfaction",
                      "Status",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-5 py-3 text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F5F5]">
                  {performance.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-8 text-center text-sm text-[#9E9E9E]"
                      >
                        No staff performance data yet.
                      </td>
                    </tr>
                  ) : (
                    performance.map((staff) => (
                      <tr
                        key={staff.staffId}
                        className="hover:bg-[#FAFAFA] transition"
                      >
                        {/* Instructor */}
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#E3F2FD] rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-black text-[#1565C0]">
                                {staff.name?.charAt(0)}
                              </span>
                            </div>
                            <span className="text-sm font-bold text-[#212121]">
                              {staff.name}
                            </span>
                          </div>
                        </td>
                        {/* Specialization */}
                        <td className="px-5 py-3 text-sm text-[#616161]">
                          {staff.speciality}
                        </td>
                        {/* Completion Rate */}
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-[#F0F0F0] rounded-full max-w-[100px]">
                              <div
                                className="h-full bg-[#1565C0] rounded-full"
                                style={{ width: `${staff.completionRate}%` }}
                              />
                            </div>
                            <span className="text-sm font-bold text-[#212121]">
                              {staff.completionRate}%
                            </span>
                          </div>
                        </td>
                        {/* Satisfaction */}
                        <td className="px-5 py-3 text-sm font-semibold text-[#212121]">
                          ⭐ {staff.completionRate > 80 ? "4.8" : "4.2"}
                        </td>
                        {/* Status */}
                        <td className="px-5 py-3">
                          <StatusBadge status="active" />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
