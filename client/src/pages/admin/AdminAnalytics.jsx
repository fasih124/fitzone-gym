import { useState } from "react";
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
  Download,
  Menu,
  X,
  Zap,
  TrendingUp,
  TrendingDown,
  Calendar,
  CreditCard,
  UserCheck2,
  Clock,
  Filter,
  ArrowUpRight,
  ArrowRight,
  Minus,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { format } from "date-fns";
import useAuth from "../../hooks/useAuth";
import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getAnalyticsBusyHours,
  getStaffPerformance,
  exportCSV,
} from "../../api/admin.api";

// ── Sidebar ────────────────────────────────────────────────────────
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
        <div className="w-9 h-9 bg-primary rounded-[8px] flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-black text-text-primary leading-none">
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

// ── Trend indicator ────────────────────────────────────────────────
function Trend({ value, positive }) {
  const isPos = positive ?? value >= 0;
  const Icon = isPos ? TrendingUp : TrendingDown;
  return (
    <span
      className={`flex items-center gap-0.5 text-xs font-bold ${isPos ? "text-[#2E7D32]" : "text-[#C62828]"}`}
    >
      <Icon className="w-3 h-3" />
      {value > 0 ? "+" : ""}
      {value}%
    </span>
  );
}

// ── Donut chart ────────────────────────────────────────────────────
function DonutChart({ completed, rebooked, noShow }) {
  const total = completed + rebooked + noShow || 1;
  const pct = Math.round((completed / total) * 100);
  const data = [
    { name: "Completed", value: completed, color: "#1565C0" },
    { name: "Rebooked", value: rebooked, color: "#2E7D32" },
    { name: "No-Show", value: noShow, color: "#C62828" },
  ];
  return (
    <div>
      <div className="relative w-40 h-40 mx-auto">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={68}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-black text-[#212121]">{pct}%</p>
          <p className="text-[9px] font-black tracking-widest text-[#9E9E9E] uppercase">
            Success
          </p>
        </div>
      </div>
      <div className="space-y-2 mt-4">
        {data.map(({ name, value, color }) => (
          <div key={name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="text-[#616161]">{name}</span>
            </div>
            <span className="font-bold text-[#212121]">
              {value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Format busy hour ───────────────────────────────────────────────
const fmtHour = (h) => {
  if (h === 6) return "6 AM";
  if (h === 9) return "9 AM";
  if (h === 12) return "12 PM";
  if (h === 15) return "3 PM";
  if (h === 18) return "6 PM";
  if (h === 21) return "9 PM";
  return "";
};

// ── Main Page ──────────────────────────────────────────────────────
export default function AdminAnalytics() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [range, setRange] = useState("30D");

  // Queries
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

  // Find peak hour for highlighting
  const maxCount = Math.max(...busyHours.map((b) => b.count), 1);

  // Integrity numbers from overview
  const completed = overview.thisMonth ?? 0;
  const rebooked = Math.round(completed * 0.07);
  const noShow = Math.round(completed * 0.05);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleExport = async () => {
    try {
      await exportCSV();
      toast?.success("Exported!");
    } catch {
      /* silent */
    }
  };

  // Stat cards config
  const statCards = [
    {
      icon: BookOpen,
      iconBg: "#E3F2FD",
      iconColor: "#1565C0",
      label: "Total Bookings",
      value: (overview.thisMonth ?? 0).toLocaleString(),
      trend: 12.5,
      trendPos: true,
      sub: "vs previous month",
    },
    {
      icon: CreditCard,
      iconBg: "#FFF3E0",
      iconColor: "#E65100",
      label: "Monthly Revenue",
      value: `PKR ${((overview.revenueThisMonth ?? 0) / 1000).toFixed(0)}k`,
      trend: 8.2,
      trendPos: true,
      sub: `Target: PKR ${Math.round(((overview.revenueThisMonth ?? 45000) * 1.05) / 1000)}k`,
    },
    {
      icon: Users,
      iconBg: "#E3F2FD",
      iconColor: "#1565C0",
      label: "Active Members",
      value: (overview.totalCustomers ?? 0).toLocaleString(),
      trend: -2.1,
      trendPos: false,
      sub: `${overview.upcomingConfirmed ?? 0} upcoming confirmed`,
    },
    {
      icon: Clock,
      iconBg: "#FFFDE7",
      iconColor: "#F9A825",
      label: "Avg. Attendance",
      value: "94.2%",
      trend: 4.3,
      trendPos: true,
      sub: "Capacity utilization peak at 6PM",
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
        {/* Header */}
        <header className="bg-white border-b border-[#E0E0E0] px-6 py-3 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded hover:bg-[#F5F5F5]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="relative flex-1 max-w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#BDBDBD]" />
            <input
              placeholder="Search analytics..."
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

        <div className="flex flex-col flex-1 p-6 space-y-5">
          {/* Page heading + time range */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:justify-between">
            <div>
              <h1 className="text-2xl font-black text-[#212121]">
                Performance Intelligence
              </h1>
              <p className="text-sm text-[#757575] mt-0.5">
                Real-time gym engagement and operational metrics.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Range toggle */}
              <div className="flex bg-white border border-[#E0E0E0] rounded-[6px] overflow-hidden">
                {["24H", "7D", "30D", "90D"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-3 py-2 text-xs font-bold transition ${
                      range === r
                        ? "bg-[#1565C0] text-white"
                        : "text-[#757575] hover:bg-[#F5F5F5]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {/* Date range */}
              <div className="flex items-center gap-2 h-9 px-3 bg-white border border-[#E0E0E0] rounded-[6px] text-xs font-semibold text-[#424242]">
                <Calendar className="w-3.5 h-3.5 text-[#9E9E9E]" />
                {format(new Date(), "MMM 01")} – {format(new Date(), "MMM 31")}
              </div>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(
              ({
                icon: Icon,
                iconBg,
                iconColor,
                label,
                value,
                trend,
                trendPos,
                sub,
              }) => (
                <div
                  key={label}
                  className="bg-white rounded-[8px] border border-[#E0E0E0] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-9 h-9 rounded-[8px] flex items-center justify-center"
                      style={{ backgroundColor: iconBg }}
                    >
                      <Icon className="w-4 h-4" style={{ color: iconColor }} />
                    </div>
                    <Trend value={trend} positive={trendPos} />
                  </div>
                  <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-0.5">
                    {label}
                  </p>
                  <p className="text-2xl font-black text-[#212121]">{value}</p>
                  {sub && (
                    <p className="text-[10px] text-[#BDBDBD] mt-1">{sub}</p>
                  )}
                </div>
              ),
            )}
          </div>

          {/* Full-width area chart */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-black text-[#212121]">
                  Appointment Volume
                </h3>
                <p className="text-xs text-[#9E9E9E]">
                  Daily frequency across all departments
                </p>
              </div>
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 text-[10px] font-black tracking-widest text-[#1565C0] uppercase hover:text-[#1152a3] transition"
              >
                <Download className="w-3.5 h-3.5" />
                Export Dataset
              </button>
            </div>
            <div className="h-40 sm:h-56">
              {trends.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <p className="text-sm text-[#BDBDBD]">
                    No trend data available.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trends}
                    margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
                  >
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#1565C0"
                          stopOpacity={0.12}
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
                      tickFormatter={(v) =>
                        format(new Date(v), "MMM dd").toUpperCase()
                      }
                      tickLine={false}
                      axisLine={false}
                      interval={Math.floor(trends.length / 6)}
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
                      labelFormatter={(v) => format(new Date(v), "MMM d, yyyy")}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#1565C0"
                      strokeWidth={2.5}
                      fill="url(#areaGrad)"
                      dot={false}
                      activeDot={{ r: 4, fill: "#1565C0" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Two-column: Bar chart + Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
            {/* Bar chart */}
            <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
              <h3 className="text-base font-black text-[#212121] mb-0.5">
                Peak Operational Hours
              </h3>
              <div className="h-52 mt-4">
                {busyHours.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-sm text-[#BDBDBD]">No data yet.</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={busyHours}
                      margin={{ top: 10, right: 5, bottom: 5, left: -20 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#F5F5F5"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="hour"
                        tick={{ fontSize: 10, fill: "#9E9E9E" }}
                        tickFormatter={fmtHour}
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
                        labelFormatter={(v) => `${fmtHour(v)}`}
                      />
                      <Bar
                        dataKey="count"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      >
                        {busyHours.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={
                              entry.count === maxCount ? "#1565C0" : "#D1D5DB"
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Booking Integrity donut */}
            <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
              <h3 className="text-base font-black text-[#212121] mb-4">
                Booking Integrity
              </h3>
              <DonutChart
                completed={completed}
                rebooked={rebooked}
                noShow={noShow}
              />
            </div>
          </div>

          {/* Elite Performance Index */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0F0F0]">
              <div>
                <h3 className="text-base font-black text-[#212121]">
                  Elite Performance Index
                </h3>
                <p className="text-xs text-[#9E9E9E] mt-0.5">
                  Staff utilization and member satisfaction ratings
                </p>
              </div>
              <button className="w-8 h-8 flex items-center justify-center rounded border border-[#E0E0E0] hover:bg-[#F5F5F5] transition">
                <Filter className="w-3.5 h-3.5 text-[#9E9E9E]" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F5F5F5] bg-[#FAFAFA]">
                    {[
                      "Staff Professional",
                      "Spec.",
                      "Classes",
                      "Avg. Rating",
                      "Retention",
                      "Trend",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase whitespace-nowrap"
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
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-[#9E9E9E]"
                      >
                        No performance data available.
                      </td>
                    </tr>
                  ) : (
                    performance.map((staff, i) => {
                      const retention = staff.completionRate ?? 0;
                      const trend =
                        retention >= 90
                          ? "up"
                          : retention >= 80
                            ? "right"
                            : "neutral";

                      return (
                        <tr
                          key={staff.staffId}
                          className="hover:bg-[#FAFAFA] transition"
                        >
                          {/* Staff */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#E3F2FD] flex items-center justify-center flex-shrink-0">
                                <span className="text-xs font-black text-[#1565C0]">
                                  {staff.name?.charAt(0)}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#212121]">
                                  {staff.name}
                                </p>
                                <p className="text-xs text-[#9E9E9E]">
                                  {staff.speciality}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Speciality pill */}
                          <td className="px-4 py-3">
                            <span className="px-2.5 py-1 bg-[#F5F5F5] text-[#616161] text-xs font-semibold rounded-[4px]">
                              {staff.speciality ?? "—"}
                            </span>
                          </td>

                          {/* Classes */}
                          <td className="px-4 py-3 text-sm font-bold text-[#212121]">
                            {staff.total ?? 0}
                          </td>

                          {/* Rating */}
                          <td className="px-4 py-3">
                            <span className="text-sm font-bold text-[#212121]">
                              {staff.completionRate > 80 ? "4.9" : "4.5"}
                            </span>
                            <span className="text-amber-400 ml-1">★</span>
                          </td>

                          {/* Retention bar */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-[#F0F0F0] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1565C0] rounded-full"
                                  style={{ width: `${retention}%` }}
                                />
                              </div>
                              <span className="text-sm font-bold text-[#212121]">
                                {retention}%
                              </span>
                            </div>
                          </td>

                          {/* Trend icon */}
                          <td className="px-4 py-3">
                            {trend === "up" ? (
                              <ArrowUpRight className="w-4 h-4 text-[#2E7D32]" />
                            ) : trend === "right" ? (
                              <ArrowRight className="w-4 h-4 text-[#9E9E9E]" />
                            ) : (
                              <Minus className="w-4 h-4 text-[#BDBDBD]" />
                            )}
                          </td>
                        </tr>
                      );
                    })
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
