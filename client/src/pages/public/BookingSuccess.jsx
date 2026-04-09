import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  CheckCircle,
  Calendar,
  Clock,
  User,
  CreditCard,
  Mail,
  ArrowLeft,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import useAuth from "../../hooks/useAuth";
import { formatCurrency } from "../../utils/formatters";

export default function BookingSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Booking data passed via navigate state from StaffProfile
  const appt = location.state?.appointment ?? null;

  const dashboardPath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "staff"
        ? "/staff/dashboard"
        : "/dashboard";

  if (!appt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#757575]">No booking data found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center px-4 py-8 sm:py-12">
      {/* Card */}
      <div className="w-full max-w-lg bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] overflow-hidden">
        {/* Blue top border */}
        <div className="h-1.5 bg-[#1565C0]" />

        <div className="px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10">
          {/* Check icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-[3px] border-[#2E7D32] flex items-center justify-center">
              <CheckCircle
                className=" w-8 h-8 sm:w-10 sm:h-10 text-[#2E7D32]"
                strokeWidth={1.5}
              />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl font-black text-[#212121] text-center mb-2">
            Booking Confirmed!
          </h1>
          <p className="text-sm text-[#757575] text-center mb-8 leading-relaxed">
            Your session at FitZone Gym has been
            <br />
            successfully scheduled.
          </p>

          {/* Details box */}
          <div className="bg-[#F5F5F5] rounded-[8px] p-4 sm:p-5 mb-6 space-y-4">
            {/* Service */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                Service
              </span>
              <span className="text-sm font-black text-[#212121]">
                {appt?.serviceName ?? "Session Booked"}
              </span>
            </div>

            <div className="h-px bg-[#E0E0E0]" />

            {/* Date + Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-1.5">
                  Date
                </p>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#1565C0]" />
                  <span className="text-sm font-semibold text-[#212121]">
                    {appt?.date
                      ? format(parseISO(appt.date), "MMMM d, yyyy")
                      : format(new Date(), "MMMM d, yyyy")}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-1.5">
                  Time
                </p>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#1565C0]" />
                  <span className="text-sm font-semibold text-[#212121]">
                    {appt?.startTime && appt?.endTime
                      ? `${appt.startTime} - ${appt.endTime}`
                      : "See confirmation email"}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-px bg-[#E0E0E0]" />

            {/* Trainer + Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-1.5">
                  Trainer
                </p>
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#1565C0]" />
                  <span className="text-sm font-semibold text-[#212121]">
                    {appt?.staffName ?? "Your Trainer"}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-1.5">
                  Price
                </p>
                <div className="flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#1565C0]" />
                  <span className="text-sm font-semibold text-[#212121]">
                    {appt?.price != null
                      ? formatCurrency(appt.price)
                      : "See confirmation email"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Email hint */}
          <div className="flex items-center justify-center gap-2 mb-6 sm:mb-7">
            <Mail className="w-4 h-4 text-[#9E9E9E]" />
            <span className="text-sm text-[#9E9E9E]">
              Check your email for confirmation
            </span>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => navigate("/my-appointments")}
              className="h-11 sm:h-12 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-bold rounded-[6px] transition"
            >
              View My Appointments
            </button>
            <button
              onClick={() => navigate("/")}
              className="h-11 sm:h-12 bg-white border-2 border-[#E0E0E0] hover:border-[#1565C0] hover:text-[#1565C0] text-[#424242] text-sm font-bold rounded-[6px] transition"
            >
              Book Another Session
            </button>
          </div>
        </div>

        {/* Powered by footer */}
        <div className="border-t border-[#F0F0F0] py-4 px-4 sm:px-6 md:px-8">
          <p className="text-[10px] font-bold tracking-widest text-[#BDBDBD] uppercase text-center">
            Powered by FitZone Kinetic Engine V2.0
          </p>
        </div>
      </div>

      {/* Back to dashboard */}
      <Link
        to={dashboardPath}
        className="mt-6 inline-flex items-center justify-center gap-2 text-center text-sm font-bold tracking-widest text-[#757575] hover:text-[#212121] uppercase transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
