import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Clock,
  User,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Zap,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import {
  getMyAppointments,
  cancelAppointment,
} from "../../api/appointment.api";
import useAuth from "../../hooks/useAuth";
import PageWrapper from "../../components/layout/PageWrapper";
import { formatTime } from "../../utils/formatters";

// ── Status Badge ───────────────────────────────────────────────────
const STATUS_STYLES = {
  confirmed: "bg-[#E8F5E9] text-[#2E7D32]",
  completed: "bg-[#F0F0F0] text-[#757575]",
  cancelled: "bg-[#FFF0F0] text-[#C62828]",
  "no-show": "bg-[#FFF3E0] text-[#E65100]",
  pending: "bg-[#E3F2FD] text-[#1565C0]",
};
function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  const label = status === "no-show" ? "NO SHOW" : status.toUpperCase();
  return (
    <span
      className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest ${style}`}
    >
      {label}
    </span>
  );
}

// ── Date Block ─────────────────────────────────────────────────────
function DateBlock({ dateStr, muted }) {
  const d = new Date(dateStr);
  return (
    <div
      className={`w-16 flex-shrink-0 rounded-[6px] flex flex-col items-center justify-center py-3 ${
        muted ? "bg-[#EEEEEE]" : "bg-[#37474F]"
      }`}
    >
      <span
        className={`text-2xl font-black leading-none ${muted ? "text-[#9E9E9E]" : "text-white"}`}
      >
        {format(d, "d")}
      </span>
      <span
        className={`text-[10px] font-bold tracking-widest uppercase mt-0.5 ${
          muted ? "text-[#BDBDBD]" : "text-[#B0BEC5]"
        }`}
      >
        {format(d, "MMM")}
      </span>
    </div>
  );
}

// ── Appointment Row ────────────────────────────────────────────────
// function AppointmentRow({ appt, onCancel, cancelling }) {
//   const [notesOpen, setNotesOpen] = useState(false);
//   // AppointmentRow only receives upcoming or past appts — check by status only
//   const isUpcoming = ["confirmed", "pending"].includes(appt.status);
//   const hasNotes = appt.status === "completed" && appt.notes;

//   const start = appt.startTime ? formatTime(appt.startTime) : null;
//   const end = appt.endTime ? formatTime(appt.endTime) : null;

//   // Icon per service type
//   const Icon = appt.service?.name?.toLowerCase().includes("hiit")
//     ? Zap
//     : appt.service?.name?.toLowerCase().includes("yoga")
//       ? Calendar
//       : Dumbbell;

//   return (
//     <div className="bg-white rounded-[8px] border border-[#E0E0E0] overflow-hidden">
//       <div className="flex items-center gap-4 p-4">
//         {/* Date block */}
//         <DateBlock dateStr={appt.date} muted={!isUpcoming} />

//         {/* Info */}
//         <div className="flex-1 min-w-0">
//           {/* Time */}
//           {start && (
//             <div className="flex items-center gap-1.5 mb-1">
//               <Clock
//                 className={`w-3.5 h-3.5 ${isUpcoming ? "text-[#1565C0]" : "text-[#9E9E9E]"}`}
//               />
//               <span
//                 className={`text-xs font-bold ${isUpcoming ? "text-[#1565C0]" : "text-[#9E9E9E]"}`}
//               >
//                 {start}
//                 {end ? ` — ${end}` : ""}
//               </span>
//             </div>
//           )}
//           {/* Service name */}
//           <p className="text-base font-black text-[#212121] truncate">
//             {appt.serviceId?.name ?? "Session"}
//           </p>
//           {/* Trainer */}
//           <div className="flex items-center gap-1 mt-0.5">
//             <Icon className="w-3 h-3 text-[#9E9E9E]" />
//             <span className="text-xs text-[#9E9E9E]">
//               {appt.staffId?.speciality ?? "Trainer"}
//             </span>
//           </div>
//         </div>

//         {/* Actions */}
//         <div className="flex items-center gap-3 flex-shrink-0">
//           <StatusBadge status={appt.status} />

//           {isUpcoming && (
//             <button
//               onClick={() => onCancel(appt._id)}
//               disabled={cancelling}
//               className="text-sm font-bold text-[#C62828] hover:text-[#B71C1C] transition disabled:opacity-50"
//             >
//               CANCEL
//             </button>
//           )}

//           {hasNotes && (
//             <button
//               onClick={() => setNotesOpen((o) => !o)}
//               className="flex items-center gap-1 text-sm font-bold text-[#1565C0] hover:text-[#1152a3] transition"
//             >
//               VIEW NOTES
//               {notesOpen ? (
//                 <ChevronUp className="w-4 h-4" />
//               ) : (
//                 <ChevronDown className="w-4 h-4" />
//               )}
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Notes panel */}
//       {notesOpen && appt.notes && (
//         <div className="border-t border-[#F0F0F0] bg-[#FAFAFA] px-6 py-4">
//           <p className="text-[10px] font-black tracking-widest text-[#1565C0] uppercase mb-2">
//             Trainer's Notes
//           </p>
//           <p className="text-sm text-[#424242] italic leading-relaxed">
//             "{appt.notes}"
//           </p>
//         </div>
//       )}
//     </div>
//   );
// }
function AppointmentRow({ appt, onCancel, cancelling }) {
  const [notesOpen, setNotesOpen] = useState(false);

  const isUpcoming = ["confirmed", "pending"].includes(appt.status);
  const hasNotes = appt.status === "completed" && appt.notes;

  const start = appt.startTime ? formatTime(appt.startTime) : null;
  const end = appt.endTime ? formatTime(appt.endTime) : null;

  const Icon = appt.service?.name?.toLowerCase().includes("hiit")
    ? Zap
    : appt.service?.name?.toLowerCase().includes("yoga")
      ? Calendar
      : Dumbbell;

  return (
    <div className="bg-white rounded-[8px] border border-[#E0E0E0] overflow-hidden">
      {/* MOBILE → column | DESKTOP → row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4">
        {/* Top section (date + info) */}
        <div className="flex gap-3 sm:gap-4 flex-1">
          {/* Date block smaller on mobile */}
          <div className="w-14 sm:w-16 flex-shrink-0">
            <DateBlock dateStr={appt.date} muted={!isUpcoming} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {start && (
              <div className="flex items-center gap-1.5 mb-1">
                <Clock
                  className={`w-3.5 h-3.5 ${isUpcoming ? "text-[#1565C0]" : "text-[#9E9E9E]"}`}
                />
                <span
                  className={`text-xs font-bold ${isUpcoming ? "text-[#1565C0]" : "text-[#9E9E9E]"}`}
                >
                  {start}
                  {end ? ` — ${end}` : ""}
                </span>
              </div>
            )}

            <p className="text-sm sm:text-base font-black text-[#212121] truncate">
              {appt.serviceId?.name ?? "Session"}
            </p>

            <div className="flex items-center gap-1 mt-0.5">
              <Icon className="w-3 h-3 text-[#9E9E9E]" />
              <span className="text-xs text-[#9E9E9E]">
                {appt.staffId?.speciality ?? "Trainer"}
              </span>
            </div>
          </div>
        </div>

        {/* Actions → STACK on mobile */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
          <StatusBadge status={appt.status} />

          {isUpcoming && (
            <button
              onClick={() => onCancel(appt._id)}
              disabled={cancelling}
              className="text-xs sm:text-sm font-bold text-[#C62828] hover:text-[#B71C1C] transition"
            >
              CANCEL
            </button>
          )}

          {hasNotes && (
            <button
              onClick={() => setNotesOpen((o) => !o)}
              className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[#1565C0]"
            >
              VIEW NOTES
              {notesOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Notes */}
      {notesOpen && appt.notes && (
        <div className="border-t border-[#F0F0F0] bg-[#FAFAFA] px-4 sm:px-6 py-4">
          <p className="text-[10px] font-black tracking-widest text-[#1565C0] uppercase mb-2">
            Trainer's Notes
          </p>
          <p className="text-sm text-[#424242] italic leading-relaxed">
            "{appt.notes}"
          </p>
        </div>
      )}
    </div>
  );
}

// ── Confirm Cancel Modal ───────────────────────────────────────────
function CancelModal({ onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.16)] p-6 w-full max-w-sm">
        <h3 className="text-lg font-black text-[#212121] mb-2">
          Cancel Appointment?
        </h3>
        <p className="text-sm text-[#757575] mb-6">
          This action cannot be undone. Cancellations within 24 hours may incur
          a 50% fee.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 h-10 border border-[#E0E0E0] rounded-[6px] text-sm font-semibold text-[#616161] hover:bg-[#F5F5F5] transition"
          >
            Keep It
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 h-10 bg-[#C62828] hover:bg-[#B71C1C] text-white text-sm font-semibold rounded-[6px] transition disabled:opacity-60"
          >
            {loading ? "Cancelling..." : "Yes, Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function MyAppointments() {
  const [tab, setTab] = useState("upcoming");
  const [cancelId, setCancelId] = useState(null);
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["my-appointments"],
    queryFn: getMyAppointments,
  });

  // API already splits data — use directly
  const res = data?.data;
  const upcoming = useMemo(() => res?.upcoming ?? [], [res]);
  const past = useMemo(() => res?.past ?? [], [res]);

  const completed = past.filter((a) => a.status === "completed");
  const others = past.filter((a) => a.status !== "completed");

  const { mutate: cancel, isPending: cancelling } = useMutation({
    mutationFn: (id) =>
      cancelAppointment(id, { reason: "Cancelled by customer" }),
    onSuccess: () => {
      toast.success("Appointment cancelled.");
      qc.invalidateQueries({ queryKey: ["my-appointments"] });
      setCancelId(null);
    },
    onError: () => {
      toast.error("Could not cancel. Please try again.");
      setCancelId(null);
    },
  });

  return (
    <PageWrapper>
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
        <div className="max-w-3xl mx-auto w-full px-3 sm:px-4 md:px-8 py-6 sm:py-8">
          {/* Heading */}
          <h1 className="text-3xl font-black text-[#212121] mb-1">
            My Appointments
          </h1>
          <p className="text-sm text-[#757575] mb-6">
            Manage your training sessions and upcoming fitness classes.
          </p>

          {/* Tabs */}
          <div className="flex gap-4 sm:gap-6 border-b border-[#E0E0E0] mb-6 overflow-x-auto">
            {["upcoming", "past"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`pb-3 text-sm font-black tracking-wider uppercase transition border-b-2 -mb-px ${
                  tab === t
                    ? "text-[#1565C0] border-[#1565C0]"
                    : "text-[#9E9E9E] border-transparent hover:text-[#616161]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-[8px] border border-[#E0E0E0] h-24 animate-pulse"
                />
              ))}
            </div>
          ) : tab === "upcoming" ? (
            /* ── UPCOMING TAB ── */
            <div className="space-y-3">
              {upcoming.length === 0 ? (
                <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-6 sm:p-10 text-center">
                  <div className="w-12 h-12 bg-[#E3F2FD] rounded-full flex items-center justify-center mx-auto mb-3">
                    <Calendar className="w-6 h-6 text-[#1565C0]" />
                  </div>
                  <p className="text-base font-bold text-[#212121] mb-1">
                    No upcoming sessions
                  </p>
                  <p className="text-sm text-[#9E9E9E] mb-4">
                    Book a session to get started!
                  </p>
                  <Link
                    to="/"
                    className="inline-block px-5 py-2 bg-[#1565C0] text-white text-sm font-bold rounded-[6px] hover:bg-[#1152a3] transition"
                  >
                    Browse Trainers
                  </Link>
                </div>
              ) : (
                upcoming.map((appt) => (
                  <AppointmentRow
                    key={appt._id}
                    appt={appt}
                    onCancel={(id) => setCancelId(id)}
                    cancelling={cancelling}
                  />
                ))
              )}
            </div>
          ) : (
            /* ── PAST TAB ── */
            <div className="space-y-6">
              {/* Recently Completed */}
              {completed.length > 0 && (
                <div>
                  <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-3">
                    Recently Completed
                  </p>
                  <div className="space-y-3">
                    {completed.map((appt) => (
                      <AppointmentRow
                        key={appt._id}
                        appt={appt}
                        onCancel={() => {}}
                        cancelling={false}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Other past (cancelled, no-show) */}
              {others.length > 0 && (
                <div>
                  {completed.length > 0 && (
                    <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-3">
                      Other
                    </p>
                  )}
                  <div className="space-y-3">
                    {others.map((appt) => (
                      <AppointmentRow
                        key={appt._id}
                        appt={appt}
                        onCancel={() => {}}
                        cancelling={false}
                      />
                    ))}
                  </div>
                </div>
              )}

              {past.length === 0 && (
                <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-6 sm:p-10 text-center">
                  <p className="text-sm text-[#9E9E9E]">
                    No past appointments yet.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cancel Confirm Modal */}
        {cancelId && (
          <CancelModal
            onConfirm={() => cancel(cancelId)}
            onClose={() => setCancelId(null)}
            loading={cancelling}
          />
        )}
      </div>{" "}
    </PageWrapper>
  );
}
