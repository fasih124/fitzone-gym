import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  User,
  Settings,
  LogOut,
  CheckCircle2,
  MoreVertical,
  ChevronRight,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";
import {
  getSchedule,
  updateAppointmentStatus,
} from "../../api/appointment.api";
import { formatTime } from "../../utils/formatters";
import PageWrapper from "../../components/layout/PageWrapper";

// ── Session Card ───────────────────────────────────────────────────
function SessionCard({ appt, onMarkComplete, onNoShow, isPending }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isCompleted = appt.status === "completed";
  const isConfirmed = appt.status === "confirmed";

  const customerName = appt.customerId?.name ?? "Customer";
  const serviceName = appt.serviceId?.name ?? "Session";
  const duration = appt.serviceId?.duration ?? 60;

  return (
    <div
      className={`relative rounded-[8px] border transition ${
        isCompleted
          ? "bg-[#FAFAFA] border-[#F0F0F0]"
          : isConfirmed
            ? "bg-white border-[#E0E0E0] shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
            : "bg-white border-[#E0E0E0]"
      }`}
    >
      <div className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          {/* Customer + service info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <p
                className={`font-bold ${isCompleted ? "text-[#9E9E9E]" : "text-[#212121]"} text-base`}
              >
                {customerName}
              </p>
              {isCompleted && (
                <CheckCircle2 className="w-4 h-4 text-[#9E9E9E]" />
              )}
            </div>
            <p
              className={`text-sm ${isConfirmed ? "text-[#1565C0] font-semibold" : "text-[#9E9E9E]"}`}
            >
              {serviceName} • {duration} min
            </p>

            {/* Tags — only on active confirmed */}
            {isConfirmed && appt.reason && (
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-2.5 py-1 bg-[#F5F5F5] border border-[#E0E0E0] text-[10px] font-bold text-[#757575] rounded uppercase tracking-wider">
                  {appt.reason}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          {isCompleted && (
            <span className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mt-1">
              Completed
            </span>
          )}

          {isConfirmed && (
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <button
                onClick={() => onMarkComplete(appt._id)}
                disabled={isPending}
                className="flex items-center gap-1.5 h-9 px-3   sm:text-xs bg-[#1565C0] hover:bg-[#1152a3] text-white text-xs font-black rounded-[6px] transition disabled:opacity-60 uppercase tracking-wider"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark Complete
              </button>
              <button
                onClick={() => onNoShow(appt._id)}
                disabled={isPending}
                className="h-9 px-3 text-xs font-black text-[#C62828] hover:bg-[#FFF5F5] rounded-[6px] transition disabled:opacity-60 uppercase tracking-wider"
              >
                No Show
              </button>
            </div>
          )}

          {/* Future session — 3 dot menu */}
          {!isCompleted && !isConfirmed && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F5F5F5] transition"
              >
                <MoreVertical className="w-4 h-4 text-[#9E9E9E]" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-9 bg-white border border-[#E0E0E0] rounded-[6px] shadow-[0_4px_16px_rgba(0,0,0,0.12)] z-10 py-1 min-w-[140px]">
                  <button
                    onClick={() => {
                      onMarkComplete(appt._id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-[#212121] hover:bg-[#F5F5F5]"
                  >
                    Mark Complete
                  </button>
                  <button
                    onClick={() => {
                      onNoShow(appt._id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-[#C62828] hover:bg-[#FFF5F5]"
                  >
                    No Show
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Upcoming Week Row ──────────────────────────────────────────────
function UpcomingRow({ appt }) {
  const time = appt.startTime ? formatTime(appt.startTime) : "—";
  const shortTime = time.replace(":00", "").toLowerCase().replace(" ", "");
  const serviceName = appt.serviceId?.name ?? "Session";
  const customer = appt.customerId?.name ?? "Customer";

  return (
    <div className="flex items-center gap-3 py-3 px-3 rounded-[6px] hover:bg-[#F5F5F5] cursor-pointer transition group">
      <div className="w-9 h-9 bg-[#F5F5F5] rounded-[6px] flex items-center justify-center flex-shrink-0 text-[11px] font-bold text-[#757575]">
        {shortTime}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#212121] truncate">
          {serviceName}
        </p>
        <p className="text-xs text-[#9E9E9E] truncate">{customer}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-[#BDBDBD] group-hover:text-[#1565C0] transition flex-shrink-0" />
    </div>
  );
}

export default function StaffDashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["staffSchedule"],
    queryFn: getSchedule,
  });

  const today = data?.data?.today ?? [];
  const upcoming = data?.data?.upcoming ?? [];
  console.log(today);
  console.log(upcoming);

  const upcomingByDay = upcoming.reduce((acc, appt) => {
    const day = format(new Date(appt.date), "EEEE, MMM d").toUpperCase();
    if (!acc[day]) acc[day] = [];
    acc[day].push(appt);
    return acc;
  }, {});

  const remaining = today.filter((a) => a.status === "confirmed").length;

  const { mutate: updateStatus, isPending } = useMutation({
    mutationFn: ({ id, status, notes }) =>
      updateAppointmentStatus(id, { status, notes }),
    onSuccess: (_, vars) => {
      toast.success(
        vars.status === "completed"
          ? "Session marked as complete!"
          : "Marked as no-show.",
      );
      qc.invalidateQueries({ queryKey: ["staffSchedule"] });
    },
    onError: () => toast.error("Could not update status. Try again."),
  });

  const handleMarkComplete = (id) => updateStatus({ id, status: "completed" });
  const handleNoShow = (id) => updateStatus({ id, status: "no-show" });

  return (
    <PageWrapper>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 md:gap-6 px-4 md:px-0">
        {/* ── LEFT: Today's Schedule ── */}
        <div>
          {/* Page title */}
          <div className="mb-2">
            <p className="text-xs font-bold tracking-widest text-text-secondary uppercase">
              Current Session
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-text-primary">
              {format(new Date(), "EEEE, MMMM d")}
            </h1>
          </div>

          <div className="flex items-center gap-3 mb-4 mt-4">
            <h2 className="text-lg font-black text-text-primary">
              Today's Schedule
            </h2>
            {remaining > 0 && (
              <span className="px-3 py-1 bg-success-light text-success text-[10px] font-black tracking-widest rounded-full uppercase">
                {remaining} Session{remaining !== 1 ? "s" : ""} Remaining
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 bg-white rounded-card border border-border animate-pulse"
                />
              ))}
            </div>
          ) : today.length === 0 ? (
            <div className="bg-white rounded-card border border-border p-10 text-center">
              <Calendar className="w-10 h-10 text-border mx-auto mb-3" />
              <p className="text-base font-bold text-text-primary">
                No sessions today
              </p>
              <p className="text-sm text-text-secondary">Enjoy your day off!</p>
            </div>
          ) : (
            <div className="bg-white rounded-card border border-border overflow-hidden">
              {today.map((appt, i) => (
                <div
                  key={appt._id}
                  className={`flex flex-col sm:flex-row gap-3 sm:gap-4 px-4 sm:px-5  py-4 ${
                    i < today.length - 1 ? "border-b border-[#F5F5F5]" : ""
                  }`}
                >
                  {/* Time */}
                  <div className="sm:w-12 flex-shrink-0 pt-1">
                    <span
                      className={`text-sm font-bold ${
                        appt.status === "confirmed"
                          ? "text-primary"
                          : "text-border"
                      }`}
                    >
                      {appt.startTime
                        ? formatTime(appt.startTime).replace(":00", "")
                        : "—"}
                    </span>
                  </div>
                  {/* Dot */}
                  <div className="hidden sm:flex flex-col items-center pt-2 flex-shrink-0">
                    <div
                      className={`w-3 h-3 rounded-full border-2 ${
                        appt.status === "completed"
                          ? "bg-border border-border"
                          : appt.status === "confirmed"
                            ? "bg-primary border-primary"
                            : "bg-white border-border"
                      }`}
                    />
                    {i < today.length - 1 && (
                      <div
                        className="w-px flex-1 bg-[#F0F0F0] mt-1"
                        style={{ minHeight: "20px" }}
                      />
                    )}
                  </div>
                  {/* Card */}
                  <div className="flex-1 pb-2">
                    <SessionCard
                      appt={appt}
                      onMarkComplete={handleMarkComplete}
                      onNoShow={handleNoShow}
                      isPending={isPending}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: Upcoming This Week ── */}
        <div className="mt-6 lg:mt-0">
          <h2 className="text-lg font-black text-text-primary mb-4">
            Upcoming This Week
          </h2>

          {Object.keys(upcomingByDay).length === 0 ? (
            <div className="bg-white rounded-card border border-border p-6 text-center">
              <p className="text-sm text-text-secondary">
                No upcoming sessions this week.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(upcomingByDay).map(([day, appts]) => (
                <div
                  key={day}
                  className="bg-white rounded-card border border-border overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#F0F0F0]">
                    <span className="text-[10px] font-black tracking-widest text-text-secondary uppercase">
                      {day}
                    </span>
                    <span className="text-[10px] font-black text-primary bg-primary-light px-2 py-0.5 rounded-full">
                      {appts.length} Slot{appts.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="px-1 py-1">
                    {appts.map((appt) => (
                      <UpcomingRow key={appt._id} appt={appt} />
                    ))}
                  </div>
                </div>
              ))}

              {/* Weekend Focus */}
              <div className="bg-primary rounded-card p-4">
                <p className="text-[10px] font-black tracking-widest text-[#90CAF9] uppercase mb-1">
                  Weekend Focus
                </p>
                <p className="text-base font-black text-white mb-3">
                  Stay consistent this weekend!
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-7 h-7 rounded-full bg-primary-hover border-2 border-primary flex items-center justify-center"
                      >
                        <User className="w-3 h-3 text-[#90CAF9]" />
                      </div>
                    ))}
                  </div>
                  <span className="text-sm font-bold text-white">
                    Sat {format(new Date(), "HH:mm")}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
