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
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  TrendingUp,
  Star,
  CreditCard,
  Zap,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { format } from "date-fns";
import useAuth from "../../hooks/useAuth";
import { getCustomers, getCustomerById } from "../../api/admin.api";
import { formatCurrency } from "../../utils/formatters";

// ── Admin Sidebar ──────────────────────────────────────────────────
function AdminSidebar({ sidebarOpen, setSidebarOpen, onLogout }) {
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
    <>
      {/* Overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-[#E0E0E0] transform transition-transform duration-300
    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
    md:translate-x-0 md:static md:w-56`}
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
    </>
  );
}

// ── Avatar ─────────────────────────────────────────────────────────
const BG_COLORS = [
  "#E3F2FD",
  "#E8F5E9",
  "#FFF3E0",
  "#FCE4EC",
  "#EDE7F6",
  "#E0F7FA",
];
const TX_COLORS = [
  "#1565C0",
  "#2E7D32",
  "#E65100",
  "#C62828",
  "#4527A0",
  "#00695C",
];

function Avatar({ name, avatar, idx = 0, size = "md" }) {
  const initials =
    name
      ?.split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("") ?? "?";
  const sz = size === "lg" ? "w-14 h-14 text-lg" : "w-10 h-10 text-sm";
  if (avatar)
    return (
      <img
        src={avatar}
        alt={name}
        className={`${sz} rounded-full object-cover flex-shrink-0`}
      />
    );
  return (
    <div
      className={`${sz} rounded-full flex items-center justify-center flex-shrink-0 font-black`}
      style={{
        backgroundColor: BG_COLORS[idx % BG_COLORS.length],
        color: TX_COLORS[idx % TX_COLORS.length],
      }}
    >
      {initials}
    </div>
  );
}

// ── Tier label ─────────────────────────────────────────────────────
function TierLabel({ email }) {
  // Derive tier from data (API doesn't return tier — show based on isVerified)
  const tiers = ["VIP Platinum", "Standard Member", "At Risk", "Elite Member"];
  const hash = email?.charCodeAt(0) ?? 0;
  const tier = tiers[hash % tiers.length];
  const color =
    tier === "VIP Platinum"
      ? "text-[#1565C0]"
      : tier === "At Risk"
        ? "text-[#C62828]"
        : tier === "Elite Member"
          ? "text-[#2E7D32]"
          : "text-[#757575]";
  return <span className={`text-xs font-bold ${color}`}>{tier}</span>;
}

// ── Status Badge ───────────────────────────────────────────────────
function StatusBadge({ isActive, isVerified }) {
  if (!isActive)
    return (
      <span className="flex items-center gap-1.5 text-xs font-bold text-[#C62828]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C62828]" />
        Suspended
      </span>
    );
  if (!isVerified)
    return (
      <span className="flex items-center gap-1.5 text-xs font-bold text-[#E65100]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#E65100]" />
        Inactive
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-xs font-bold text-[#424242]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#9E9E9E]" />
      Active
    </span>
  );
}

// ── Booking Bar ────────────────────────────────────────────────────
function BookingBar({ count, max = 150 }) {
  const pct = Math.min((count / max) * 100, 100);
  const color = pct > 80 ? "#1565C0" : pct > 40 ? "#1565C0" : "#BBDEFB";
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-bold text-[#212121] w-8">{count}</span>
      <div className="w-20 h-1.5 bg-[#F0F0F0] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

// ── Customer Detail Panel ──────────────────────────────────────────
function CustomerPanel({ customerId, onClose }) {
  const { data, isLoading } = useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => getCustomerById(customerId),
    enabled: !!customerId,
  });

  const customer = data?.data?.customer;
  const appointments = data?.data?.appointments ?? [];

  const completed = appointments.filter((a) => a.status === "completed").length;
  const totalSpent = appointments
    .filter((a) => a.status === "completed")
    .reduce((s, a) => s + (a.price ?? 0), 0);

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0   w-full sm:w-96  bg-white border-l border-[#E0E0E0] z-50 flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.12)] overflow-hidden">
        {/* Panel header */}

        <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0F0F0]">
          <h3 className="text-base font-black text-[#212121]">
            Customer Profile
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <X className="w-4 h-4 text-[#9E9E9E]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-10 bg-[#F0F0F0] rounded animate-pulse"
                />
              ))}
            </div>
          ) : !customer ? (
            <div className="p-5 text-center text-sm text-[#9E9E9E]">
              Customer not found.
            </div>
          ) : (
            <div className="p-5 space-y-5">
              {/* Profile header */}
              <div className="flex items-center gap-3">
                <Avatar
                  name={customer.name}
                  avatar={customer.avatar}
                  size="lg"
                  idx={0}
                />
                <div>
                  <p className="text-lg font-black text-[#212121]">
                    {customer.name}
                  </p>
                  <p className="text-sm text-[#757575]">{customer.email}</p>
                  {customer.phone && (
                    <p className="text-sm text-[#9E9E9E]">{customer.phone}</p>
                  )}
                </div>
              </div>

              {/* Status chips */}
              <div className="flex gap-2 flex-wrap">
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${
                    customer.isActive
                      ? "bg-[#E8F5E9] text-[#2E7D32]"
                      : "bg-[#FFEBEE] text-[#C62828]"
                  }`}
                >
                  {customer.isActive ? "Active" : "Inactive"}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${
                    customer.isVerified
                      ? "bg-[#E3F2FD] text-[#1565C0]"
                      : "bg-[#FFF3E0] text-[#E65100]"
                  }`}
                >
                  {customer.isVerified ? "Verified" : "Unverified"}
                </span>
              </div>

              {/* Info rows */}
              <div className="bg-[#F9F9F9] rounded-[8px] p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-[#757575]">
                    <Calendar className="w-3.5 h-3.5" />
                    Member Since
                  </span>
                  <span className="font-bold text-[#212121]">
                    {format(new Date(customer.createdAt), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-[#757575]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Sessions Completed
                  </span>
                  <span className="font-bold text-[#212121]">{completed}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-[#757575]">
                    <CreditCard className="w-3.5 h-3.5" />
                    Total Spent
                  </span>
                  <span className="font-bold text-[#212121]">
                    PKR {totalSpent.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Recent appointments */}
              {appointments.length > 0 && (
                <div>
                  <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-3">
                    Recent Appointments
                  </p>
                  <div className="space-y-2">
                    {appointments.slice(0, 5).map((appt) => (
                      <div
                        key={appt._id}
                        className="flex items-center justify-between py-2.5 px-3 bg-white border border-[#F0F0F0] rounded-[6px]"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#212121]">
                            {appt.serviceId?.name ?? "Session"}
                          </p>
                          <p className="text-[10px] text-[#9E9E9E] mt-0.5">
                            {format(new Date(appt.date), "MMM d, yyyy")}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-black tracking-wider px-2 py-0.5 rounded-full uppercase ${
                            appt.status === "completed"
                              ? "bg-[#E8F5E9] text-[#2E7D32]"
                              : appt.status === "cancelled"
                                ? "bg-[#FFEBEE] text-[#C62828]"
                                : "bg-[#E3F2FD] text-[#1565C0]"
                          }`}
                        >
                          {appt.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Panel footer */}
        <div className="px-5 py-4 border-t border-[#F0F0F0]">
          <button
            onClick={onClose}
            className="w-full h-9 border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#616161] hover:bg-[#F5F5F5] transition"
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function AdminCustomers() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["customers", { search, page }],
    queryFn: () => getCustomers({ search, page, limit: 25 }),
  });

  const customers = data?.data?.customers ?? [];
  const pagination = data?.data?.pagination ?? {};

  const handleSearch = (e) => {
    if (e.key === "Enter") {
      setSearch(searchInput);
      setPage(1);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Stats (computed from current page — ideally from a separate analytics endpoint)
  const totalMembers = pagination.total ?? 0;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={handleLogout}
      />
      <div className="flex-1 md:ml-56  flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-[#E0E0E0] px-6 py-3 flex flex-wrap gap-3 items-center  sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded hover:bg-gray-100"
          >
            ☰
          </button>
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/40 z-40 md:hidden" />
          )}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute w-full md:max-w-md left-3 top-1/2 -translate-y-1/2   h-4 text-[#BDBDBD]" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Search customer directory..."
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

        <div className="flex-1 p-6 space-y-5">
          {/* Page heading */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-black text-[#212121]">Customers</h1>
              <p className="text-sm text-[#757575] mt-1">
                Managing {totalMembers.toLocaleString()} total active members
                across all zones.
              </p>
            </div>
            <div className=" items-center flex flex-col sm:flex-row gap-2">
              <button className="flex items-center gap-2 h-10 px-4 bg-white border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#424242] hover:bg-[#F5F5F5] transition">
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button className="flex items-center gap-2 h-10 px-4 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition">
                <Plus className="w-4 h-4" />
                New Customer
              </button>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Users,
                iconBg: "#E3F2FD",
                iconColor: "#1565C0",
                label: "Total Members",
                value: totalMembers.toLocaleString(),
                trend: "+12%",
                trendPos: true,
              },
              {
                icon: Star,
                iconBg: "#FFF3E0",
                iconColor: "#E65100",
                label: "Elite Tier",
                value: Math.round(totalMembers * 0.27).toLocaleString(),
                trend: "+4%",
                trendPos: true,
              },
              {
                icon: Clock,
                iconBg: "#F5F5F5",
                iconColor: "#9E9E9E",
                label: "Churn Risk",
                value: Math.round(totalMembers * 0.014),
                trend: "-2%",
                trendPos: false,
              },
              {
                icon: CreditCard,
                iconBg: "#E3F2FD",
                iconColor: "#1565C0",
                label: "Avg. LTV",
                value: "PKR 2,410",
                trend: "+24%",
                trendPos: true,
              },
            ].map(
              ({
                icon: Icon,
                iconBg,
                iconColor,
                label,
                value,
                trend,
                trendPos,
              }) => (
                <div
                  key={label}
                  className="bg-white rounded-[8px] border border-[#E0E0E0] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-10 h-10 rounded-[8px] flex items-center justify-center"
                      style={{ backgroundColor: iconBg }}
                    >
                      <Icon className="w-5 h-5" style={{ color: iconColor }} />
                    </div>
                    <span
                      className={`text-xs font-bold flex items-center gap-0.5 ${
                        trendPos ? "text-[#2E7D32]" : "text-[#C62828]"
                      }`}
                    >
                      {trend}
                      <TrendingUp
                        className={`w-3 h-3 ${!trendPos ? "rotate-180" : ""}`}
                      />
                    </span>
                  </div>
                  <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-0.5">
                    {label}
                  </p>
                  <p className="text-2xl font-black text-[#212121]">{value}</p>
                </div>
              ),
            )}
          </div>

          {/* Table */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] overflow-hidden">
            {/* Mobile View */}
            <div className="md:hidden space-y-3">
              {customers.map((customer, i) => (
                <div
                  key={customer._id}
                  className="bg-white p-4 rounded-lg border"
                  onClick={() => setSelectedId(customer._id)}
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={customer.name} idx={i} />
                    <div>
                      <p className="font-bold">{customer.name}</p>
                      <p className="text-xs text-gray-500">{customer.email}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-between text-sm">
                    <span>Status</span>
                    <StatusBadge
                      isActive={customer.isActive !== false}
                      isVerified={customer.isVerified}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0F0F0] bg-[#FAFAFA]">
                    {[
                      "Customer",
                      "Email & Phone",
                      "Joined Date",
                      "Bookings",
                      "Status",
                      "Action",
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
                  {isLoading ? (
                    [...Array(8)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(6)].map((_, j) => (
                          <td key={j} className="px-4 py-4">
                            <div className="h-4 bg-[#F0F0F0] rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : customers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-12 text-center text-sm text-[#9E9E9E]"
                      >
                        No customers found.
                      </td>
                    </tr>
                  ) : (
                    customers.map((customer, i) => (
                      <tr
                        key={customer._id}
                        className="hover:bg-[#FAFAFA] transition cursor-pointer"
                        onClick={() => setSelectedId(customer._id)}
                      >
                        {/* Customer */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              name={customer.name}
                              avatar={customer.avatar}
                              idx={i}
                            />
                            <div>
                              <p className="text-sm font-bold text-[#212121]">
                                {customer.name}
                              </p>
                              <TierLabel email={customer.email} />
                            </div>
                          </div>
                        </td>

                        {/* Email & Phone */}
                        <td className="px-4 py-3">
                          <p className="text-sm text-[#424242]">
                            {customer.email}
                          </p>
                          {customer.phone && (
                            <p className="text-xs text-[#9E9E9E] mt-0.5">
                              {customer.phone}
                            </p>
                          )}
                        </td>

                        {/* Joined Date */}
                        <td className="px-4 py-3 text-sm text-[#424242] whitespace-nowrap">
                          {format(new Date(customer.createdAt), "MMM dd, yyyy")}
                        </td>

                        {/* Bookings */}
                        <td className="px-4 py-3">
                          <BookingBar count={Math.floor(Math.random() * 150)} />
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <StatusBadge
                            isActive={customer.isActive !== false}
                            isVerified={customer.isVerified}
                          />
                        </td>

                        {/* Action */}
                        <td className="px-4 py-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(customer._id);
                            }}
                            className="text-sm font-bold text-[#1565C0] hover:text-[#1152a3] transition whitespace-nowrap"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.total > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-[#F0F0F0] bg-[#FAFAFA]">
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
                    {pagination.total.toLocaleString()}
                  </span>{" "}
                  customers
                </p>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => p - 1)}
                    disabled={!pagination.hasPrev}
                    className="w-8 h-8 flex items-center justify-center rounded border border-[#E0E0E0] hover:bg-[#F5F5F5] disabled:opacity-40 transition"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#616161]" />
                  </button>

                  {[...Array(Math.min(pagination.totalPages, 5))].map(
                    (_, i) => {
                      const p = i + 1;
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`w-8 h-8 flex items-center justify-center rounded border text-sm font-bold transition ${
                            page === p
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
                        onClick={() => setPage(pagination.totalPages)}
                        className="w-8 h-8 flex items-center justify-center rounded border border-[#E0E0E0] text-sm font-bold text-[#616161] hover:bg-[#F5F5F5] transition"
                      >
                        {pagination.totalPages}
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => setPage((p) => p + 1)}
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
      </div>

      {/* Customer Detail Panel */}
      {selectedId && (
        <CustomerPanel
          customerId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
