import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  User,
  Clock,
  ChevronRight,
  Mail,
} from "lucide-react";
import { formatDistanceToNow, format, isFuture } from "date-fns";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import {
  getMyAppointments,
  cancelAppointment,
} from "../../api/appointment.api";
import { formatDate, formatTime, formatCurrency } from "../../utils/formatters";

import PageWrapper from "../../components/layout/PageWrapper";

// ── Status Badge ───────────────────────────────────────────────────
const STATUS_STYLES = {
  completed: "bg-[#E8F5E9] text-[#2E7D32]",
  cancelled: "bg-[#FFEBEE] text-[#C62828]",
  "no-show": "bg-[#FFF3E0] text-[#E65100]",
  confirmed: "bg-[#E3F2FD] text-[#1565C0]",
  pending: "bg-[#F5F5F5] text-[#757575]",
};
function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase ${style}`}
    >
      {status === "no-show" ? "NO SHOW" : status}
    </span>
  );
}

// ── Time greeting ──────────────────────────────────────────────────
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// ── Starts In chip ─────────────────────────────────────────────────
function StartsIn({ dateStr }) {
  if (!dateStr) return null;

  // Handle both ISO strings and Date objects safely
  const date = typeof dateStr === "string" ? new Date(dateStr) : dateStr;

  // Guard against invalid dates
  if (isNaN(date.getTime())) return null;

  if (!isFuture(date)) return null;

  const label = formatDistanceToNow(date, { addSuffix: false });

  return (
    <div className="bg-[#FFF3E0] border border-[#FFE0B2] rounded-[6px] px-3 py-2">
      <p className="text-[9px] font-bold tracking-widest text-[#E65100] uppercase mb-0.5">
        Starts In
      </p>
      <p className="text-sm font-black text-[#E65100]">{label}</p>
    </div>
  );
}
export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["my-appointments"],
    queryFn: getMyAppointments,
  });

  // API returns { upcoming: [...], past: [...] } directly — no filtering needed
  const res = data?.data;
  const upcoming = useMemo(() => res?.upcoming ?? [], [res]);
  const past = useMemo(() => res?.past ?? [], [res]);

  const nextAppt = upcoming[0] ?? null;
  const completed = past.filter((a) => a.status === "completed").length;
  const totalSpent = past
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + (a.price ?? 0), 0);

  const { mutate: cancel, isPending: cancelling } = useMutation({
    mutationFn: (id) =>
      cancelAppointment(id, { reason: "Cancelled by customer" }),
    onSuccess: () => {
      toast.success("Appointment cancelled.");
      qc.invalidateQueries({ queryKey: ["my-appointments"] });
    },
    onError: () => toast.error("Could not cancel. Please try again."),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="w-8 h-8 border-[3px] border-[#1565C0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PageWrapper>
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
              to="/my-appointments"
              className="text-sm font-medium text-[#616161] hover:text-[#1565C0] transition"
            >
              My Bookings
            </Link>
            <Link
              to="/profile"
              className="w-8 h-8 bg-[#E3F2FD] rounded-full flex items-center justify-center hover:bg-[#BBDEFB] transition"
            >
              <User className="w-4 h-4 text-[#1565C0]" />
            </Link>
          </div>
        </nav> */}

        <div className="max-w-5xl mx-auto w-full px-4 md:px-8 py-8 space-y-6">
          {/* Greeting */}
          <div>
            <h1 className="text-3xl font-black text-[#212121]">
              {getGreeting()}, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-sm text-[#757575] mt-1">
              {completed > 0
                ? `You've completed ${completed} session${completed !== 1 ? "s" : ""}. Keep pushing your limits!`
                : "Welcome! Ready to book your first session?"}
            </p>
          </div>

          {/* Top section: next appt + stats */}
          <div className="grid md:grid-cols-[1fr_280px] gap-4">
            {/* Next Appointment Card */}
            {nextAppt ? (
              <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6 flex flex-col gap-4 overflow-hidden relative">
                {/* Badge */}
                <div className="inline-flex items-center gap-1.5 bg-[#E3F2FD] rounded-full px-3 py-1 w-fit">
                  <Calendar className="w-3.5 h-3.5 text-[#1565C0]" />
                  <span className="text-[10px] font-black tracking-widest text-[#1565C0] uppercase">
                    Upcoming Session
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-black text-[#212121] mb-1">
                      {nextAppt.serviceId?.name ?? "Session"}
                    </h2>
                    <div className="flex items-center gap-1.5 mb-4">
                      <User className="w-3.5 h-3.5 text-[#9E9E9E]" />
                      <span className="text-sm text-[#757575]">
                        With{" "}
                        <span className="text-[#1565C0] font-semibold">
                          {nextAppt.staffId?.speciality ?? "Your Trainer"}
                        </span>
                      </span>
                    </div>

                    {/* Date / Time / Starts In chips */}
                    <div className="flex flex-wrap gap-2">
                      <div className="bg-[#F5F5F5] rounded-[6px] px-3 py-2">
                        <p className="text-[9px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-0.5">
                          Date
                        </p>
                        <p className="text-sm font-bold text-[#212121]">
                          {format(new Date(nextAppt.date), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="bg-[#F5F5F5] rounded-[6px] px-3 py-2">
                        <p className="text-[9px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-0.5">
                          Time
                        </p>
                        <p className="text-sm font-bold text-[#212121]">
                          {nextAppt.startTime
                            ? formatTime(nextAppt.startTime)
                            : "—"}
                        </p>
                      </div>
                      <StartsIn dateStr={nextAppt.date} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <button className="h-11 px-5 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition whitespace-nowrap">
                      Add to Calendar
                    </button>
                    <button
                      onClick={() => cancel(nextAppt._id)}
                      disabled={cancelling}
                      className="text-sm text-[#C62828] hover:text-[#B71C1C] font-medium transition"
                    >
                      Cancel Appointment
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* No upcoming */
              <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-8 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 bg-[#E3F2FD] rounded-full flex items-center justify-center">
                  <Calendar className="w-7 h-7 text-[#1565C0]" />
                </div>
                <p className="text-base font-bold text-[#212121]">
                  No upcoming sessions
                </p>
                <p className="text-sm text-[#9E9E9E]">
                  Ready to book your next session?
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="mt-2 h-10 px-5 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition"
                >
                  Book Now
                </button>
              </div>
            )}

            {/* Stat Cards */}
            <div className="flex flex-col gap-3">
              {/* Upcoming */}
              <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-[#E3F2FD] rounded-[8px] flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-[#1565C0]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                    Upcoming
                  </p>
                  <p className="text-2xl font-black text-[#212121]">
                    {upcoming.length}
                  </p>
                </div>
              </div>

              {/* Completed */}
              <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-[#E8F5E9] rounded-[8px] flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-[#2E7D32]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                    Completed
                  </p>
                  <p className="text-2xl font-black text-[#212121]">
                    {completed}
                  </p>
                </div>
              </div>

              {/* Total Spent */}
              <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-[#FFF3E0] rounded-[8px] flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-5 h-5 text-[#E65100]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                    Total Spent
                  </p>
                  <p className="text-xl font-black text-[#212121]">
                    {formatCurrency(totalSpent)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-black text-[#212121]">
                Recent Activity
              </h2>
              <Link
                to="/my-appointments"
                className="text-sm font-semibold text-[#1565C0] hover:text-[#1152a3] transition"
              >
                View All History
              </Link>
            </div>

            {past.length === 0 ? (
              <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-8 text-center">
                <p className="text-sm text-[#9E9E9E]">
                  No recent activity yet.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] divide-y divide-[#F0F0F0]">
                {past.map((appt) => (
                  <div
                    key={appt._id}
                    className="flex items-center gap-4 px-5 py-4"
                  >
                    {/* Icon */}
                    <div className="w-10 h-10 bg-[#F5F5F5] rounded-[8px] flex items-center justify-center flex-shrink-0">
                      <Dumbbell className="w-5 h-5 text-[#9E9E9E]" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#212121] truncate">
                        {appt.serviceId?.name ?? "Session"}
                      </p>
                      <p className="text-xs text-[#9E9E9E] mt-0.5">
                        {format(new Date(appt.date), "MMM d")}
                        {appt.startTime && ` • ${formatTime(appt.startTime)}`}
                        {appt.staffId?.speciality &&
                          ` • ${appt.staffId.speciality}`}
                      </p>
                    </div>

                    {/* Status */}
                    <StatusBadge status={appt.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CTA Banner */}
          <div className="bg-[#424242] rounded-[8px] overflow-hidden flex items-center justify-between px-7 py-6 gap-4">
            <div>
              <h3 className="text-lg font-black text-white mb-1">
                Ready for another challenge?
              </h3>
              <p className="text-sm text-[#9E9E9E]">
                Personal trainers are available for bookings next week.
              </p>
            </div>
            <button
              onClick={() => navigate("/")}
              className="flex-shrink-0 h-11 px-6 bg-white hover:bg-[#F5F5F5] text-[#212121] text-sm font-bold rounded-[6px] transition"
            >
              Book New Session
            </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
