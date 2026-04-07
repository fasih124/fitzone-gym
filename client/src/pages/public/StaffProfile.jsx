import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Star,
  Clock,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Info,
  Share2,
  Globe,
  Mail,
  UserCheck,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
  getDay,
  addDays,
} from "date-fns";
import toast from "react-hot-toast";
import { getStaffById } from "../../api/staff.api";
import { getSlots, bookAppointment } from "../../api/appointment.api";
import useAuth from "../../hooks/useAuth";
import { formatTime, formatCurrency } from "../../utils/formatters";

// ── helpers ────────────────────────────────────────────────────────
const DAY_NAMES = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= Math.round(rating)
              ? "text-amber-400 fill-amber-400"
              : "text-[#E0E0E0] fill-[#E0E0E0]"
          }`}
        />
      ))}
    </div>
  );
}

// ── Calendar ───────────────────────────────────────────────────────
function BookingCalendar({ selectedDate, onSelect, availability }) {
  const [viewMonth, setViewMonth] = useState(new Date());
  const today = startOfDay(new Date());

  const days = useMemo(() => {
    const start = startOfMonth(viewMonth);
    const end = endOfMonth(viewMonth);
    const all = eachDayOfInterval({ start, end });
    // pad start: Monday=0
    const startPad = (getDay(start) + 6) % 7;
    const padDays = Array.from({ length: startPad }, (_, i) =>
      addDays(start, -(startPad - i)),
    );
    return [...padDays, ...all];
  }, [viewMonth]);

  const isAvailableDay = (date) => {
    const key = format(date, "EEEE").toLowerCase();
    return Object.keys(availability ?? {}).includes(key);
  };

  return (
    <div>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-base font-bold text-[#212121]">
          {format(viewMonth, "MMMM yyyy")}
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => setViewMonth((m) => subMonths(m, 1))}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <ChevronLeft className="w-4 h-4 text-[#616161]" />
          </button>
          <button
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#F5F5F5] transition"
          >
            <ChevronRight className="w-4 h-4 text-[#616161]" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map((d, i) => (
          <div
            key={i}
            className="text-center text-[11px] font-bold text-[#9E9E9E] py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((day, i) => {
          const isCurrentMonth = day.getMonth() === viewMonth.getMonth();
          const isPast = isBefore(startOfDay(day), today);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const available = isCurrentMonth && !isPast && isAvailableDay(day);
          const isThisToday = isToday(day);

          return (
            <button
              key={i}
              disabled={!available}
              onClick={() => available && onSelect(day)}
              className={`
                h-9 w-full flex items-center justify-center rounded-full text-sm font-medium transition
                ${!isCurrentMonth ? "text-[#E0E0E0] cursor-default" : ""}
                ${isCurrentMonth && isPast && !isSelected ? "text-[#BDBDBD] cursor-not-allowed" : ""}
                ${available && !isSelected ? "text-[#212121] hover:bg-[#E3F2FD] cursor-pointer" : ""}
                ${isSelected ? "bg-[#1565C0] text-white" : ""}
                ${isThisToday && !isSelected ? "ring-2 ring-[#1565C0] text-[#1565C0] font-bold" : ""}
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

// ── Time Slots ─────────────────────────────────────────────────────
function TimeSlots({ slots, selectedSlot, onSelect }) {
  if (!slots || slots.length === 0)
    return (
      <p className="text-sm text-[#9E9E9E] text-center py-3">
        No available slots for this day.
      </p>
    );

  return (
    <div className="grid grid-cols-3 gap-2">
      {slots.map((slot) => {
        const isSelected = selectedSlot?.start === slot.start;
        const isBooked = false; // API only returns available slots — all are bookable

        return (
          <button
            key={slot.start}
            disabled={isBooked}
            onClick={() => !isBooked && onSelect(slot)}
            className={`
              h-10 rounded-[6px] text-sm font-medium transition border
              ${
                isBooked
                  ? "bg-[#F5F5F5] text-[#BDBDBD] border-[#E0E0E0] cursor-not-allowed line-through"
                  : isSelected
                    ? "bg-[#1565C0] text-white border-[#1565C0]"
                    : "bg-white text-[#212121] border-[#E0E0E0] hover:border-[#1565C0] hover:text-[#1565C0]"
              }
            `}
          >
            {format(new Date(`2000-01-01T${slot.start}`), "hh:mm aa")
              .replace("AM", "AM")
              .replace("PM", "PM")}
          </button>
        );
      })}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function StaffProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Booking state
  const [step, setStep] = useState(1); // 1=date, 2=slot, 3=confirm
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedService, setSelectedService] = useState(null);

  // Fetch staff profile
  // Fix staff query
  const { data: staffData, isLoading } = useQuery({
    queryKey: ["staffProfile", id],
    queryFn: () => getStaffById(id),
  });
  const staff = staffData?.data?.staff; // ← was data?.data?.data

  // Fix slots query
  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ["slots", id, selectedDate],
    queryFn: () =>
      getSlots({ staffId: id, date: format(selectedDate, "yyyy-MM-dd") }),
    enabled: !!selectedDate,
  });
  const slots = slotsData?.data?.slots ?? []; // ← was data?.data?.data, field is slots not data

  // Book mutation
  const { mutate: book, isPending: booking } = useMutation({
    mutationFn: bookAppointment,
    onSuccess: (res) => {
      const appt = res.data?.appointment;
      navigate("/booking-success", {
        state: {
          appointment: {
            serviceName: selectedService?.name,
            staffName: staff?.name,
            date: appt?.date ?? format(selectedDate, "yyyy-MM-dd"),
            startTime: selectedSlot?.start,
            endTime: selectedSlot?.end,
            price: selectedService?.price,
          },
        },
      });
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message || "Booking failed. Please try again.";
      toast.error(msg);
    },
  });

  const handleDateSelect = (date) => {
    if (!selectedService) {
      toast.error("Please select a service first");
      return;
    }
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep(2);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleConfirm = () => {
    if (!isAuthenticated) {
      toast.error("Please log in to book a session");
      navigate("/login");
      return;
    }
    if (!selectedDate || !selectedSlot || !selectedService) {
      toast.error("Please select a service, date and time");
      return;
    }
    book({
      staffId: id,
      serviceId: selectedService.id,
      date: format(selectedDate, "yyyy-MM-dd"),
      startTime: selectedSlot.start,
      endTime: selectedSlot.end,
    });
  };

  const handleChangeSelection = () => {
    setStep(1);
    setSelectedSlot(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#1565C0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <p className="text-[#757575]">Trainer not found.</p>
      </div>
    );
  }

  const workingDays = Object.entries(staff.availabilitySummary ?? {}).map(
    ([key, val]) => ({ key, ...val }),
  );

  const stepLabel =
    step === 1 ? "STEP 1 OF 3" : step === 2 ? "STEP 2 OF 3" : "STEP 3 OF 3";

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      {/* Navbar */}
      <nav className="h-14 bg-white border-b border-[#E0E0E0] flex items-center px-6 md:px-10 sticky top-0 z-50">
        <Link
          to="/"
          className="text-xl font-black italic text-[#1565C0] tracking-tight mr-auto"
        >
          FitZone Gym
        </Link>
        {/* <div className="hidden md:flex items-center gap-8 text-sm text-[#616161] font-medium mr-8">
          {["Classes", "Memberships", "Locations", "Schedule"].map(
            (item, i) => (
              <span
                key={item}
                className={`hover:text-[#212121] cursor-pointer transition ${i === 2 ? "text-[#1565C0] border-b-2 border-[#1565C0] pb-0.5" : ""}`}
              >
                {item}
              </span>
            ),
          )}
        </div> */}
        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to={
                user.role === "admin"
                  ? "/admin/dashboard"
                  : user.role === "staff"
                    ? "/staff/dashboard"
                    : "/dashboard"
              }
              className="text-sm font-semibold text-white bg-[#1565C0] hover:bg-[#1152a3] transition px-4 py-2 rounded-[6px]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <span className="text-sm font-medium text-[#1565C0] transition px-2 text-[#1565C0] border-b-4 rounded-sm border-[#1565C0] pb-0.5">
                Booking
              </span>
              <Link
                to="/login"
                className="text-sm font-medium text-[#212121] hover:text-[#1565C0] transition px-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold text-white bg-[#1565C0] hover:bg-[#1152a3] transition px-4 py-2 rounded-[6px]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Main content */}
      <div className="max-w-6xl mx-auto w-full px-4 md:px-8 py-8 grid md:grid-cols-[1fr_380px] gap-8 items-start">
        {/* ── LEFT COLUMN ── */}
        <div className="space-y-8">
          {/* Profile header */}
          <div className="flex gap-5 items-start">
            {staff.avatar ? (
              <img
                src={staff.avatar}
                alt={staff.name}
                className="w-24 h-24 rounded-[8px] object-cover border border-[#E0E0E0] flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-[8px] bg-[#E3F2FD] flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-10 h-10 text-[#1565C0]" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-black text-[#212121]">
                  {staff.name}
                </h1>
                {staff.speciality && (
                  <span className="px-3 py-1 bg-[#1565C0] text-white text-[10px] font-bold tracking-widest rounded-full uppercase">
                    {staff.speciality}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                <StarRating rating={staff.rating ?? 0} />
                <span className="text-sm font-semibold text-[#212121]">
                  {staff.rating?.toFixed(1)}
                </span>
                <span className="text-sm text-[#9E9E9E]">
                  ({staff.totalReviews ?? 0} reviews)
                </span>
              </div>
              {staff.bio && (
                <p className="text-sm text-[#616161] mt-3 leading-relaxed max-w-lg">
                  {staff.bio}
                </p>
              )}
            </div>
          </div>

          {/* Signature Services */}
          {staff.services?.length > 0 && (
            <div>
              <h2 className="text-lg font-black text-[#212121] border-l-4 border-[#1565C0] pl-3 mb-4">
                Signature Services
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {staff.services.map((service) => (
                  <button
                    key={service._id}
                    onClick={() => {
                      setSelectedService(service);
                      setSelectedDate(null);
                      setSelectedSlot(null);
                      setStep(1);
                    }}
                    className={`text-left p-4 rounded-[8px] border-2 transition ${
                      selectedService?._id === service._id
                        ? "border-[#1565C0] bg-[#E3F2FD]"
                        : "border-[#E0E0E0] bg-white hover:border-[#BDBDBD]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-[#212121]">
                        {service.name}
                      </span>
                      <span className="text-sm font-black text-[#1565C0]">
                        {formatCurrency(service.price)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#9E9E9E]">
                      <Clock className="w-3 h-3" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider">
                        {service.duration} Minutes
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Working Hours */}
          {workingDays.length > 0 && (
            <div>
              <h2 className="text-lg font-black text-[#212121] border-l-4 border-[#1565C0] pl-3 mb-4">
                Working Hours
              </h2>
              <div className="bg-white rounded-[8px] border border-[#E0E0E0] overflow-hidden">
                <div className="grid grid-cols-4 px-4 py-2 bg-[#F5F5F5] border-b border-[#E0E0E0]">
                  {["DAY", "START", "END", "SLOT"].map((h) => (
                    <span
                      key={h}
                      className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase"
                    >
                      {h}
                    </span>
                  ))}
                </div>
                {workingDays.map((day, i) => {
                  const isCurrentDay =
                    new Date()
                      .toLocaleDateString("en-US", { weekday: "long" })
                      .toLowerCase() === day.key;
                  return (
                    <div
                      key={day.key}
                      className={`grid grid-cols-4 px-4 py-3 items-center ${
                        i < workingDays.length - 1
                          ? "border-b border-[#F0F0F0]"
                          : ""
                      } ${isCurrentDay ? "bg-[#F8FAFF]" : ""}`}
                    >
                      <span
                        className={`text-sm font-semibold capitalize ${isCurrentDay ? "text-[#1565C0]" : "text-[#212121]"}`}
                      >
                        {day.key.charAt(0).toUpperCase() + day.key.slice(1)}
                      </span>
                      <span className="text-sm text-[#616161]">
                        {day.startTime
                          ? format(
                              new Date(`2000-01-01T${day.startTime}`),
                              "hh:mm aa",
                            )
                          : "—"}
                      </span>
                      <span className="text-sm text-[#616161]">
                        {day.endTime
                          ? format(
                              new Date(`2000-01-01T${day.endTime}`),
                              "hh:mm aa",
                            )
                          : "—"}
                      </span>
                      <span className="text-sm text-[#616161]">
                        {day.slotDuration ?? 60}m
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN — Booking Widget ── */}
        <div className="space-y-4 md:sticky md:top-20">
          {/* Main booking card */}
          <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-black text-[#212121]">
                Book a Session
              </h2>
              <span className="text-[10px] font-bold tracking-widest text-[#9E9E9E] bg-[#F5F5F5] px-2 py-1 rounded uppercase">
                {stepLabel}
              </span>
            </div>

            {/* Service selector (always visible at top) */}
            {!selectedService && (
              <div className="mb-4 p-3 bg-[#FFF8E1] border border-[#FFE082] rounded-[6px]">
                <p className="text-xs font-semibold text-[#E65100]">
                  ← Please select a service from the left to begin booking
                </p>
              </div>
            )}

            {selectedService && (
              <div className="mb-4 flex items-center justify-between bg-[#E3F2FD] px-3 py-2 rounded-[6px]">
                <span className="text-sm font-semibold text-[#1565C0]">
                  {selectedService.name}
                </span>
                <button
                  onClick={() => {
                    setSelectedService(null);
                    setStep(1);
                    setSelectedDate(null);
                    setSelectedSlot(null);
                  }}
                  className="text-xs text-[#757575] hover:text-[#C62828] transition"
                >
                  Change
                </button>
              </div>
            )}

            {/* Step 1 & 2: Calendar + Slots */}
            {step < 3 && (
              <>
                <BookingCalendar
                  selectedDate={selectedDate}
                  onSelect={handleDateSelect}
                  availability={staff.availabilitySummary}
                />

                {/* Slots */}
                {selectedDate && (
                  <div className="mt-5">
                    <p className="text-[11px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-3">
                      Available Times
                    </p>
                    {slotsLoading ? (
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div
                            key={i}
                            className="h-10 bg-[#F0F0F0] rounded-[6px] animate-pulse"
                          />
                        ))}
                      </div>
                    ) : (
                      <TimeSlots
                        slots={slots}
                        selectedSlot={selectedSlot}
                        onSelect={handleSlotSelect}
                      />
                    )}
                  </div>
                )}
              </>
            )}

            {/* Step 3: Booking Summary */}
            {step === 3 && selectedDate && selectedSlot && (
              <div className="space-y-4">
                {/* Re-show calendar collapsed summary */}
                <div className="bg-[#F8FAFF] border border-[#E3F2FD] rounded-[8px] p-4 flex items-start gap-3">
                  <div className="w-9 h-9 bg-[#1565C0] rounded-[6px] flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-[#1565C0] uppercase">
                      Booking Summary
                    </p>
                    <p className="text-sm font-bold text-[#212121] mt-0.5">
                      {format(selectedDate, "EEE, MMM d")} •{" "}
                      {format(
                        new Date(`2000-01-01T${selectedSlot.start}`),
                        "hh:mm aa",
                      )}
                    </p>
                  </div>
                </div>

                {/* Service + price row */}
                {selectedService && (
                  <div className="flex items-center justify-between py-2 border-b border-[#F0F0F0]">
                    <span className="text-sm text-[#424242]">
                      {selectedService.name}
                    </span>
                    <span className="text-sm font-bold text-[#212121]">
                      {formatCurrency(selectedService.price)}
                    </span>
                  </div>
                )}

                {/* Confirm button */}
                <button
                  onClick={handleConfirm}
                  disabled={booking}
                  className="w-full h-12 bg-[#1565C0] hover:bg-[#1152a3] disabled:opacity-70 text-white font-bold text-sm rounded-[6px] transition"
                >
                  {booking ? "Confirming..." : "Confirm Booking"}
                </button>

                <button
                  onClick={handleChangeSelection}
                  className="w-full text-sm text-[#616161] hover:text-[#212121] transition text-center py-1"
                >
                  Change Selection
                </button>
              </div>
            )}
          </div>

          {/* Cancellation Policy */}
          <div className="bg-white rounded-[8px] border border-[#E0E0E0] p-4 flex gap-3">
            <div className="w-7 h-7 bg-[#1565C0] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <Info className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#E65100]">
                Cancellation Policy
              </p>
              <p className="text-xs text-[#757575] mt-1 leading-relaxed">
                Cancel up to 24 hours before your session for a full refund.
                Late cancellations may incur a 50% fee.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E0E0E0] px-6 md:px-10 pt-10 pb-4 mt-auto">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <span className="text-xl font-black italic text-[#1565C0] tracking-tight">
              FitZone Gym
            </span>
            <p className="text-sm text-[#757575] mt-3 leading-relaxed max-w-xs">
              Building elite fitness experiences through architectural precision
              and high-performance training.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-3">
              Resources
            </p>
            {["Help Center", "Safety Protocols", "Privacy Policy"].map(
              (item) => (
                <p
                  key={item}
                  className="text-sm text-[#616161] hover:text-[#1565C0] cursor-pointer transition mb-1.5"
                >
                  {item}
                </p>
              ),
            )}
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-3">
              Connect
            </p>
            <div className="flex gap-2">
              {[Share2, Globe, Mail].map((Icon, i) => (
                <div
                  key={i}
                  className="w-9 h-9 bg-[#F5F5F5] rounded-[6px] flex items-center justify-center hover:bg-[#E3F2FD] cursor-pointer transition"
                >
                  <Icon className="w-4 h-4 text-[#616161]" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-[#E0E0E0] pt-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-[#9E9E9E]">
            © 2024 FitZone Gym. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-[#757575]">
            <span className="hover:text-[#212121] cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-[#212121] cursor-pointer">
              Terms of Service
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
