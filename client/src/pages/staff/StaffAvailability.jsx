import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Lightbulb,
  Save,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addDays,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
  parseISO,
} from "date-fns";
import toast from "react-hot-toast";
import PageWrapper from "../../components/layout/PageWrapper";
import { getMyProfile, updateAvailability } from "../../api/staff.api";

// ── Constants ──────────────────────────────────────────────────────
const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
const DAY_LABELS = {
  monday: "MONDAY",
  tuesday: "TUESDAY",
  wednesday: "WEDNESDAY",
  thursday: "THURSDAY",
  friday: "FRIDAY",
  saturday: "SATURDAY",
  sunday: "SUNDAY",
};
const OFF_HINTS = {
  monday: "Rest Day",
  tuesday: "Rest Day",
  wednesday: "Day of Rest / Personal Training Only",
  thursday: "Rest Day",
  friday: "Rest Day",
  saturday: "Weekend Rest",
  sunday: "Center Closed",
};
const DEFAULT_DAY = {
  isWorking: false,
  startTime: "09:00",
  endTime: "17:00",
  slotDuration: 60,
};

// ── Toggle Switch ──────────────────────────────────────────────────
function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
        checked ? "bg-[#1565C0]" : "bg-[#E0E0E0]"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ── Time Input ─────────────────────────────────────────────────────
function TimeInput({ value, onChange }) {
  return (
    <div className="relative">
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 pl-3 pr-8 rounded-[6px] border border-[#E0E0E0] text-sm font-semibold text-[#212121] bg-white outline-none focus:border-[#1565C0] focus:ring-2 focus:ring-[#E3F2FD] transition appearance-none"
      />
      <Clock className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9E9E9E] pointer-events-none" />
    </div>
  );
}

// ── Mini Calendar ──────────────────────────────────────────────────
function MiniCalendar({ blockedDates, onToggleDate }) {
  const [viewMonth, setViewMonth] = useState(new Date());
  const today = startOfDay(new Date());

  const days = useMemo(() => {
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);
    const all = eachDayOfInterval({ start, end });
    const startPad = getDay(start); // 0=Sun
    const padDays = Array.from({ length: startPad }, (_, i) =>
      addDays(start, -(startPad - i)),
    );
    return [...padDays, ...all];
  }, [viewMonth]);

  const DAY_HEADS = ["S", "M", "T", "W", "T", "F", "S"];

  const isBlocked = (date) =>
    blockedDates.some((b) => isSameDay(parseISO(b.slice(0, 10)), date));

  return (
    <div>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-black text-[#212121] uppercase tracking-wider">
          {format(viewMonth, "MMMM yyyy")}
        </p>
        <div className="flex gap-1">
          <button
            onClick={() => setViewMonth((m) => subMonths(m, 1))}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-[#616161]" />
          </button>
          <button
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <ChevronRight className="w-3.5 h-3.5 text-[#616161]" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_HEADS.map((d, i) => (
          <div
            key={i}
            className="text-center text-[10px] font-bold text-[#9E9E9E] py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {days.map((day, i) => {
          const inMonth = day.getMonth() === viewMonth.getMonth();
          const isPast = isBefore(startOfDay(day), today);
          const blocked = inMonth && isBlocked(day);
          const todayDay = isToday(day);

          return (
            <button
              key={i}
              onClick={() => inMonth && !isPast && onToggleDate(day)}
              disabled={!inMonth || isPast}
              className={`
                h-8 w-full flex items-center justify-center rounded-full text-xs font-medium transition
                ${!inMonth ? "text-[#E0E0E0] cursor-default" : ""}
                ${inMonth && isPast ? "text-[#BDBDBD] cursor-not-allowed" : ""}
                ${inMonth && !isPast && !blocked && !todayDay ? "text-[#212121] hover:bg-[#F5F5F5]" : ""}
                ${blocked ? "bg-[#FFEBEE] text-[#C62828] font-bold" : ""}
                ${todayDay && !blocked ? "border-2 border-[#C62828] text-[#C62828] font-bold" : ""}
              `}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Block Card ─────────────────────────────────────────────────────
function BlockCard({ dateStr, onRemove }) {
  const date = parseISO(dateStr.slice(0, 10));
  return (
    <div className="flex items-center gap-3 p-3 bg-white border border-[#E0E0E0] rounded-[8px] flex-wrap">
      <div className="w-12 flex-shrink-0 bg-[#FFF3E0] border border-[#FFE0B2] rounded-[6px] flex flex-col items-center py-1.5">
        <span className="text-[9px] font-black tracking-widest text-[#E65100] uppercase">
          {format(date, "MMM")}
        </span>
        <span className="text-lg font-black text-[#E65100] leading-none">
          {format(date, "dd")}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#212121]">Blocked Date</p>
        <p className="text-xs text-[#9E9E9E]">ALL DAY • FULL BLOCK</p>
      </div>
      <button
        onClick={() => onRemove(dateStr)}
        className="w-8 h-8 flex items-center justify-center rounded-[6px] hover:bg-[#FFF5F5] text-[#9E9E9E] hover:text-[#C62828] transition flex-shrink-0"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function StaffAvailability() {
  const qc = useQueryClient();

  // Fetch current profile
  const { data: profileData, isLoading } = useQuery({
    queryKey: ["myStaffProfile"],
    queryFn: getMyProfile,
  });
  const profile = profileData?.data?.profile;

  // Local state for edits
  const [availability, setAvailability] = useState(null);
  const [blockedDates, setBlockedDates] = useState([]);
  const [isDirty, setIsDirty] = useState(false);

  // Initialise from fetched data
  useMemo(() => {
    if (profile && !availability) {
      const avail = {};
      DAYS.forEach((day) => {
        avail[day] = profile.availability?.[day] ?? { ...DEFAULT_DAY };
      });
      setAvailability(avail);
      setBlockedDates(profile.blockedDates ?? []);
    }
  }, [profile]);

  // Save mutation
  const { mutate: save, isPending: saving } = useMutation({
    mutationFn: (data) => updateAvailability(data),
    onSuccess: () => {
      toast.success("Availability saved successfully!");
      setIsDirty(false);
      qc.invalidateQueries({ queryKey: ["myStaffProfile"] });
    },
    onError: () => toast.error("Failed to save. Please try again."),
  });

  const handleToggleDay = (day, val) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], isWorking: val },
    }));
    setIsDirty(true);
  };

  const handleTimeChange = (day, field, val) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: val },
    }));
    setIsDirty(true);
  };

  const handleToggleDate = (date) => {
    const iso = format(date, "yyyy-MM-dd");
    setBlockedDates((prev) => {
      const exists = prev.some((d) => d.slice(0, 10) === iso);
      const next = exists
        ? prev.filter((d) => d.slice(0, 10) !== iso)
        : [...prev, iso];
      setIsDirty(true);
      return next;
    });
  };

  const handleRemoveDate = (dateStr) => {
    setBlockedDates((prev) => prev.filter((d) => d !== dateStr));
    setIsDirty(true);
  };

  const handleSave = () => {
    save({
      availability,
      blockedDates: blockedDates.map((d) => d.slice(0, 10)),
    });
  };

  const handleDiscard = () => {
    if (profile) {
      const avail = {};
      DAYS.forEach((day) => {
        avail[day] = profile.availability?.[day] ?? { ...DEFAULT_DAY };
      });
      setAvailability(avail);
      setBlockedDates(profile.blockedDates ?? []);
      setIsDirty(false);
    }
  };

  if (isLoading || !availability) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-[3px] border-[#1565C0] border-t-transparent rounded-full animate-spin" />
        </div>
      </PageWrapper>
    );
  }

  const workingCount = DAYS.filter((d) => availability[d]?.isWorking).length;

  return (
    <PageWrapper>
      {/* Page title */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-[#212121]">
          Set Your Availability
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 sm:gap-6 pb-24">
        {/* ── LEFT: Weekly Schedule ── */}
        <div>
          {/* Card header */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 px-4 sm:px-6 py-4 border-[#F0F0F0] text-left sm:text-right">
              <div>
                <h2 className="text-lg font-black text-[#212121]">
                  Weekly Recurring Schedule
                </h2>
                <p className="text-sm text-[#757575] mt-0.5">
                  Define your standard working hours for each day of the week.
                </p>
              </div>
              <div className="text-right flex-shrink-0 ml-4">
                <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase">
                  Default Slot
                </p>
                <p className="text-base font-black text-[#1565C0]">
                  60 Minutes
                </p>
              </div>
            </div>

            {/* Day rows */}
            <div className="divide-y divide-[#F5F5F5]">
              {DAYS.map((day) => {
                const dayData = availability[day] ?? DEFAULT_DAY;
                const isOn = dayData.isWorking;

                return (
                  <div
                    key={day}
                    className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-4 sm:px-6 py-4 transition ${
                      isOn ? "bg-white" : "bg-[#FAFAFA]"
                    }`}
                  >
                    {/* Day name */}
                    <span
                      className={`w-full sm:w-28 text-sm font-black tracking-wider uppercase ${
                        isOn ? "text-[#212121]" : "text-[#BDBDBD]"
                      }`}
                    >
                      {DAY_LABELS[day]}
                    </span>
                    <div className="flex items-center justify-end gap-2 sm:gap-3 w-full sm:w-auto">
                      {/* Toggle */}
                      <Toggle
                        checked={isOn}
                        onChange={(val) => handleToggleDay(day, val)}
                      />

                      {/* Status label */}
                      <span
                        className={`text-xs font-black tracking-widest uppercase w-16 flex-shrink-0 ${
                          isOn ? "text-[#1565C0]" : "text-[#BDBDBD]"
                        }`}
                      >
                        {isOn ? "WORKING" : "OFF"}
                      </span>
                    </div>
                    {/* Time inputs or hint */}
                    {isOn ? (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 w-full">
                        <TimeInput
                          value={dayData.startTime}
                          onChange={(val) =>
                            handleTimeChange(day, "startTime", val)
                          }
                        />
                        <span className="text-xs font-bold text-[#9E9E9E]">
                          TO
                        </span>
                        <TimeInput
                          value={dayData.endTime}
                          onChange={(val) =>
                            handleTimeChange(day, "endTime", val)
                          }
                        />
                      </div>
                    ) : (
                      <p className="text-sm italic text-[#BDBDBD] flex-1">
                        {OFF_HINTS[day]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Blocked Dates ── */}
        <div className="space-y-4">
          {/* Blocked Dates card */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-[#212121]">
                Blocked Dates
              </h2>
              <button
                onClick={() =>
                  toast("Click a date on the calendar to block it")
                }
                className="w-8 h-8 bg-[#1565C0] hover:bg-[#1152a3] text-white rounded-full flex items-center justify-center transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Mini calendar */}
            <MiniCalendar
              className="h-7 sm:h-8 w-full flex items-center justify-center rounded-full text-xs"
              blockedDates={blockedDates}
              onToggleDate={handleToggleDate}
            />

            {/* Upcoming blocks */}
            {blockedDates.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] font-black tracking-widest text-[#9E9E9E] uppercase mb-2">
                  Upcoming Blocks
                </p>
                <div className="space-y-2">
                  {blockedDates.sort().map((d) => (
                    <BlockCard
                      key={d}
                      dateStr={d}
                      onRemove={handleRemoveDate}
                    />
                  ))}
                </div>
              </div>
            )}

            {blockedDates.length === 0 && (
              <div className="mt-4 text-center py-4">
                <p className="text-xs text-[#BDBDBD]">
                  Click any future date to block it
                </p>
              </div>
            )}
          </div>

          {/* Tip card */}
          <div className="bg-[#1565C0] rounded-[8px] p-5  border border-[#E0E0E0] p-4 sm:p-5">
            <Lightbulb className="w-6 h-6 text-[#90CAF9] mb-2" />
            <h3 className="text-base font-black text-white mb-2">
              Optimizing Your Slots
            </h3>
            <p className="text-sm text-[#BBDEFB] leading-relaxed">
              Most members prefer morning slots (07:00–09:00). Consider opening
              your schedule earlier to increase booking rates by 15%.
            </p>
          </div>
        </div>
      </div>

      {/* ── Sticky bottom bar ── */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E0E0E0] px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 z-30">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#1565C0] flex-shrink-0" />
          <p className="text-xs sm:text-sm text-[#616161]">
            Changes will affect all future bookings from{" "}
            <span className="font-bold text-[#212121]">next Monday</span>.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDiscard}
            disabled={!isDirty || saving}
            className=" h-10 px-5 text-sm font-semibold text-[#616161] hover:text-[#212121] disabled:opacity-40 transition"
          >
            Discard
          </button>
          <button
            onClick={handleSave}
            disabled={!isDirty || saving}
            className="flex items-center gap-2 h-10 px-5 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-50 text-white text-sm font-bold rounded-[6px] transition"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Availability"}
          </button>
        </div>
      </div>
    </PageWrapper>
  );
}
