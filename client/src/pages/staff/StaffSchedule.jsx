import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  HelpCircle,
  Plus,
  MapPin,
  Users,
} from "lucide-react";
import {
  format,
  addWeeks,
  subWeeks,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isToday,
  isSameDay,
} from "date-fns";
import useAuth from "../../hooks/useAuth";
import { getSchedule } from "../../api/appointment.api";
import { formatTime } from "../../utils/formatters";
import PageWrapper from "../../components/layout/PageWrapper";

// ── Reusable Sidebar (same as StaffDashboard) ──────────────────────
// function Sidebar({ onLogout }) {
//   const path = window.location.pathname;
//   const navItems = [
//     { icon: LayoutDashboard, label: "Dashboard", to: "/staff/dashboard" },
//     { icon: Calendar, label: "My Schedule", to: "/staff/schedule" },
//     { icon: Clock, label: "Availability", to: "/staff/availability" },
//     { icon: User, label: "Profile", to: "/profile" },
//   ];
//   return (
//     <aside className="w-56 min-h-screen bg-white border-r border-[#E0E0E0] flex flex-col fixed left-0 top-0 z-40">
//       <div className="px-5 pt-6 pb-4 border-b border-[#F0F0F0] flex items-center gap-2">
//         <div className="w-8 h-8 bg-[#1565C0] rounded-[6px] flex items-center justify-center flex-shrink-0">
//           <span className="text-white font-black text-xs">FZ</span>
//         </div>
//         <div>
//           <p className="text-sm font-black tracking-widest text-[#1565C0] uppercase leading-none">
//             Fitzone
//           </p>
//           <p className="text-[9px] font-bold tracking-widest text-[#9E9E9E] uppercase">
//             Staff Portal
//           </p>
//         </div>
//       </div>
//       <nav className="flex-1 px-3 py-4 space-y-0.5">
//         {navItems.map(({ icon: Icon, label, to }) => (
//           <Link
//             key={to}
//             to={to}
//             className={`flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-semibold transition ${
//               path === to
//                 ? "bg-[#E3F2FD] text-[#1565C0]"
//                 : "text-[#616161] hover:bg-[#F5F5F5]"
//             }`}
//           >
//             <Icon className="w-4 h-4 flex-shrink-0" />
//             {label}
//           </Link>
//         ))}
//       </nav>
//       <div className="px-3 pb-5 border-t border-[#F0F0F0] pt-3 space-y-0.5">
//         <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-semibold text-[#616161] hover:bg-[#F5F5F5] transition">
//           <Settings className="w-4 h-4" /> Settings
//         </button>
//         <button
//           onClick={onLogout}
//           className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm font-semibold text-[#616161] hover:bg-[#FFF5F5] hover:text-[#C62828] transition"
//         >
//           <LogOut className="w-4 h-4" /> Logout
//         </button>
//       </div>
//     </aside>
//   );
// }

// ── Appointment block colors ───────────────────────────────────────
const BLOCK_COLORS = [
  { bg: "#EFF6FF", border: "#1565C0", text: "#1565C0" },
  { bg: "#F0FDF4", border: "#2E7D32", text: "#2E7D32" },
  { bg: "#FFF7ED", border: "#E65100", text: "#C2410C" },
  { bg: "#FDF4FF", border: "#7C3AED", text: "#7C3AED" },
  { bg: "#FEF2F2", border: "#B91C1C", text: "#B91C1C" },
];
const colorFor = (idx) => BLOCK_COLORS[idx % BLOCK_COLORS.length];

// ── Hours shown on grid ────────────────────────────────────────────
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const HOUR_HEIGHT = window.innerWidth < 640 ? 60 : 80; // px per hour
// const [HOUR_HEIGHT, setHourHeight] = useState(80);

// useEffect(() => {
//   const update = () => {
//     setHourHeight(window.innerWidth < 640 ? 60 : 80);
//   };
//   update();
//   window.addEventListener("resize", update);
//   return () => window.removeEventListener("resize", update);
// }, []);
// ── Appointment Block ──────────────────────────────────────────────
function ApptBlock({ appt, colorIdx }) {
  const color = colorFor(colorIdx);

  // Calculate position
  const [startH, startM] = (appt.startTime ?? "08:00").split(":").map(Number);
  const [endH, endM] = (appt.endTime ?? "09:00").split(":").map(Number);
  const topOffset = (startH - 8 + startM / 60) * HOUR_HEIGHT;
  const heightPx = Math.max(
    (endH - startH + (endM - startM) / 60) * HOUR_HEIGHT,
    40,
  );

  const customer = appt.customerId?.name ?? "Customer";
  const service = appt.serviceId?.name ?? "Session";

  return (
    <div
      className="absolute left-0.5 right-0.5 rounded-[4px] px-2 py-1.5 overflow-hidden cursor-pointer hover:brightness-95 transition"
      style={{
        top: `${topOffset}px`,
        height: `${heightPx}px`,
        backgroundColor: color.bg,
        borderLeft: `3px solid ${color.border}`,
      }}
    >
      <p
        className="text-[10px] font-black tracking-wider uppercase leading-none mb-0.5"
        style={{ color: color.text }}
      >
        {service.length > 18 ? service.slice(0, 18) + "…" : service}
      </p>
      <p className="text-[11px] sm:text-xs font-semibold text-[#212121] leading-tight truncate">
        {customer}
      </p>
      {heightPx > 60 && (
        <div className="flex items-center gap-1 mt-1">
          <MapPin className="w-2.5 h-2.5 text-[#9E9E9E]" />
          <span className="text-[10px] text-[#9E9E9E]">Zone A</span>
        </div>
      )}
    </div>
  );
}

// ── Now Line ───────────────────────────────────────────────────────
function NowLine() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  if (hours < 8 || hours > 18) return null;
  const top = (hours - 8 + minutes / 60) * HOUR_HEIGHT;

  return (
    <div
      className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
      style={{ top: `${top}px` }}
    >
      <span className="bg-[#C62828] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full ml-1 flex-shrink-0">
        NOW
      </span>
      <div className="flex-1 h-px bg-[#C62828] ml-1" />
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function StaffSchedule() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [weekStart, setWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [view, setView] = useState("week");
  const [search, setSearch] = useState("");

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const { data, isLoading } = useQuery({
    queryKey: ["staffSchedule"],
    queryFn: getSchedule,
  });

  const today = data?.data?.today ?? [];
  const upcoming = data?.data?.upcoming ?? [];
  const allAppts = [...today, ...upcoming];

  // Filter by search
  const filtered = search
    ? allAppts.filter(
        (a) =>
          a.customerId?.name?.toLowerCase().includes(search.toLowerCase()) ||
          a.serviceId?.name?.toLowerCase().includes(search.toLowerCase()),
      )
    : allAppts;

  // Get appointments for a specific day
  const apptsForDay = (day) =>
    filtered.filter((a) => isSameDay(new Date(a.date), day));

  // Stats
  const totalSessions = allAppts.length;
  const completedCount = allAppts.filter(
    (a) => a.status === "completed",
  ).length;
  const fillRate =
    totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <PageWrapper>
      <div className="flex flex-col min-h-[calc(100vh-8rem)]">
        {/* ── Calendar Toolbar ── */}
        {/* ── Calendar Toolbar ── */}
        <div className="flex flex-col gap-3 mb-4">
          {/* ── Top Row ── */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full">
            <h1 className="text-xl sm:text-2xl font-black text-text-primary mr-auto">
              My Schedule
            </h1>

            {/* Search */}
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-border" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search appointments..."
                className="w-full h-9 pl-9 pr-4 rounded-button border border-border text-sm bg-bg outline-none focus:border-primary focus:bg-white transition"
              />
            </div>
          </div>

          {/* ── Bottom Row ── */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Week nav */}
            <div className="flex items-center gap-1 bg-white border border-border rounded-button px-2">
              <button
                onClick={() => setWeekStart((w) => subWeeks(w, 1))}
                className="w-7 h-8 flex items-center justify-center hover:text-primary transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs sm:text-sm font-bold text-text-primary px-2 whitespace-nowrap">
                {format(weekStart, "MMM d")} – {format(weekEnd, "d, yyyy")}
              </span>

              <button
                onClick={() => setWeekStart((w) => addWeeks(w, 1))}
                className="w-7 h-8 flex items-center justify-center hover:text-primary transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Today */}
            <button
              onClick={() =>
                setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
              }
              className="text-sm font-semibold text-primary hover:underline px-1"
            >
              Today
            </button>

            {/* View toggle */}
            <div className="flex bg-bg rounded-button p-0.5 border border-border">
              {["DAY", "WEEK", "MONTH"].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v.toLowerCase())}
                  className={`px-3 py-1 rounded-[4px] text-xs font-bold transition ${
                    view === v.toLowerCase()
                      ? "bg-white text-text-primary shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* New Session */}
            <button className="flex items-center gap-1.5 h-9 px-4 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-button transition">
              <Plus className="w-4 h-4" />
              New Session
            </button>
          </div>
        </div>
        {/* <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
          {/* Page title 
          <h1 className="text-xl sm:text-2xl font-black text-text-primary mr-auto">
            My Schedule
          </h1>

          {/* Search 
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-border" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search appointments..."
              className="h-9 pl-9 pr-4 rounded-button border border-border text-sm bg-bg outline-none focus:border-primary focus:bg-white transition w-52"
            />
          </div>

          {/* Week nav 
          <div className="flex items-center gap-1 bg-white border border-border rounded-button px-2">
            <button
              onClick={() => setWeekStart((w) => subWeeks(w, 1))}
              className="w-7 h-8 flex items-center justify-center hover:text-primary transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs sm:text-sm font-bold text-text-primary px-2 whitespace-nowrap">
              {format(weekStart, "MMM d")} – {format(weekEnd, "d, yyyy")}
            </span>
            <button
              onClick={() => setWeekStart((w) => addWeeks(w, 1))}
              className="w-7 h-8 flex items-center justify-center hover:text-primary transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() =>
              setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
            }
            className="text-sm font-semibold text-primary hover:underline px-1"
          >
            Today
          </button>

          {/* View toggle 
          <div className="flex bg-bg rounded-button p-0.5 border border-border">
            {["DAY", "WEEK", "MONTH"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v.toLowerCase())}
                className={`px-3 py-1 rounded-[4px] text-xs font-bold transition ${
                  view === v.toLowerCase()
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button className="flex items-center gap-1.5 h-9 px-4 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-button transition">
            <Plus className="w-4 h-4" />
            New Session
          </button>
        </div> */}

        {/* ── Calendar Grid ── */}
        <div className="flex-1 overflow-auto scrollbar-thin scroll-smooth">
          <div className="min-w-[700px] sm:min-w-[800px]">
            {/* Day headers */}
            <div
              className="grid sticky top-0 bg-white z-30 border-b border-[#E0E0E0]"
              style={{ gridTemplateColumns: "64px repeat(7, 1fr)" }}
            >
              <div className="border-r border-[#F0F0F0]" />
              {days.map((day) => (
                <div
                  key={day.toISOString()}
                  className={`py-3 text-center border-r border-[#F0F0F0] last:border-r-0 ${
                    isToday(day) ? "bg-[#E3F2FD]" : ""
                  }`}
                >
                  <p
                    className={`text-[10px] font-black tracking-widest uppercase ${
                      isToday(day) ? "text-[#1565C0]" : "text-[#9E9E9E]"
                    }`}
                  >
                    {format(day, "EEE")}
                  </p>
                  <p
                    className={`text-xl font-black ${
                      isToday(day) ? "text-[#1565C0]" : "text-[#212121]"
                    }`}
                  >
                    {format(day, "d")}
                  </p>
                </div>
              ))}
            </div>

            {/* Time grid */}
            <div
              className="grid relative z-100"
              style={{ gridTemplateColumns: "64px repeat(7, 1fr)" }}
            >
              {/* Hour rows background */}
              <div className="col-span-8 absolute inset-0 pointer-events-none">
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="border-b border-[#F5F5F5]"
                    style={{ height: `${HOUR_HEIGHT}px` }}
                  />
                ))}
                {/* Staff break block */}
                <div
                  className="absolute left-16 right-0 flex items-center justify-center"
                  style={{
                    top: `${(12 - 8) * HOUR_HEIGHT}px`,
                    height: `${HOUR_HEIGHT}px`,
                    background:
                      "repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0,0,0,0.015) 8px, rgba(0,0,0,0.015) 16px)",
                  }}
                >
                  <span className="text-[10px] font-black tracking-widest text-[#BDBDBD] uppercase">
                    Staff Break Block
                  </span>
                </div>
              </div>

              {/* Time labels */}
              <div
                className="relative z-10"
                style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
              >
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="absolute right-2 pt-2 text-[10px] font-bold text-[#BDBDBD] -translate-y-2"
                    style={{ top: `${(h - 8) * HOUR_HEIGHT}px` }}
                  >
                    {h < 12
                      ? `${h}:00 AM`
                      : h === 12
                        ? "12:00 PM"
                        : `${h - 12}:00 PM`}
                  </div>
                ))}
              </div>

              {/* Day columns with appointments */}
              {days.map((day, dayIdx) => {
                const dayAppts = apptsForDay(day);
                return (
                  <div
                    key={day.toISOString()}
                    className={`relative border-r border-[#F0F0F0] last:border-r-0 ${
                      isToday(day) ? "bg-[#FAFEFF]" : "bg-white"
                    }`}
                    style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
                  >
                    {/* Now line — only on today's column */}
                    {isToday(day) && <NowLine />}

                    {/* Appointment blocks */}
                    {dayAppts.map((appt, i) => (
                      <ApptBlock key={appt._id} appt={appt} colorIdx={i} />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Bottom Stats ── */}
        <div className="bg-white border-t border-[#E0E0E0] px-4 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: Calendar,
              label: "Total Sessions",
              value: totalSessions,
              color: "#1565C0",
              bg: "#E3F2FD",
            },
            {
              icon: Clock,
              label: "Weekly Hours",
              value: `${totalSessions * 1}h`,
              color: "#E65100",
              bg: "#FFF3E0",
            },
            {
              icon: Users,
              label: "Client Interactions",
              value: totalSessions,
              color: "#1565C0",
              bg: "#E3F2FD",
            },
            {
              icon: Calendar,
              label: "Fill Rate",
              value: `${fillRate}%`,
              color: "#2E7D32",
              bg: "#E8F5E9",
            },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div
              key={label}
              className="flex items-center gap-3 bg-[#F9F9F9] rounded-[8px] px-4 py-3"
            >
              <div
                className="w-10 h-10 rounded-[8px] flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: bg }}
              >
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <div>
                <p className="text-xl font-black text-[#212121]">{value}</p>
                <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating + button */}
      <button className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-[#1565C0] hover:bg-[#1152a3] text-white rounded-full shadow-[0_4px_16px_rgba(21,101,192,0.4)] flex items-center justify-center transition z-50">
        <Plus className="w-6 h-6" />
      </button>
      {/* </div> */}
    </PageWrapper>
  );
}
