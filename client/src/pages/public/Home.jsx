import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  Star,
  Calendar,
  Dumbbell,
  UserCheck,
  Globe,
  Mail,
  Phone,
  ChevronRight,
  Users,
  TrendingUp,
  Award,
} from "lucide-react";
import { getStaff } from "../../api/staff.api";
import useAuth from "../../hooks/useAuth";

// ── Day pill helper ──────────────────────────────────────────────
const DAY_MAP = {
  monday: "M",
  tuesday: "T",
  wednesday: "W",
  thursday: "T",
  friday: "F",
  saturday: "S",
  sunday: "S",
};

function DayPill({ day, active }) {
  return (
    <span
      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition
      ${active ? "bg-[#1565C0] text-white" : "bg-[#F0F0F0] text-[#9E9E9E]"}`}
    >
      {DAY_MAP[day] ?? day[0].toUpperCase()}
    </span>
  );
}

// ── Staff Card ────────────────────────────────────────────────────

function StaffCard({ staff }) {
  const navigate = useNavigate();
  const workingDays = ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const activeDays = staff.workingDays ?? [];

  return (
    <div className="bg-white rounded-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.08)] p-6 flex flex-col gap-4 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow">
      <div className="flex flex-col items-center text-center gap-2">
        {staff.avatar ? (
          <img
            src={staff.avatar}
            alt={staff.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-[#E3F2FD]"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-[#E3F2FD] flex items-center justify-center">
            <UserCheck className="w-8 h-8 text-[#1565C0]" />
          </div>
        )}
        <div>
          <h3 className="text-base font-bold text-[#212121]">{staff.name}</h3>
          {staff.speciality && (
            <span className="inline-block mt-1 px-2 py-0.5 bg-[#E3F2FD] text-[#1565C0] text-[10px] font-bold tracking-wider rounded-full uppercase">
              {staff.speciality}
            </span>
          )}
        </div>
      </div>

      {staff.rating > 0 && (
        <div className="flex items-center justify-center gap-1">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="text-sm font-semibold text-[#212121]">
            {staff.rating?.toFixed(1)}
          </span>
          <span className="text-xs text-[#9E9E9E]">
            ({staff.totalReviews ?? 0} reviews)
          </span>
        </div>
      )}

      {staff.services?.length > 0 && (
        <p className="text-xs text-[#757575] text-center line-clamp-2">
          {staff.services.map((s) => s.name).join(", ")}
        </p>
      )}

      <div className="flex items-center justify-center gap-1.5">
        {workingDays.map((d) => (
          <DayPill key={d} day={d} active={activeDays.includes(d)} />
        ))}
      </div>

      <button
        onClick={() => navigate(`/staff/${staff.id}`)}
        className="w-full h-10 bg-[#1565C0] hover:bg-[#1152a3] text-white text-sm font-semibold rounded-[6px] transition mt-auto"
      >
        Book Session
      </button>
    </div>
  );
}
// ── Main Page ─────────────────────────────────────────────────────
export default function Home() {
  const { user } = useAuth();

  const businessId = user?.businessId ?? import.meta.env.VITE_BUSINESS_ID;

  const { data: staffData, isLoading } = useQuery({
    queryKey: ["allStaff", businessId],
    queryFn: () => getStaff({ businessId }),
    enabled: !!businessId, // don't fire if businessId is undefined
  });
  const staffList = staffData?.data?.staff ?? [];

  return (
    <div className="min-h-screen  flex flex-col bg-[#F5F5F5]">
      {/* ── Navbar ── */}
      <nav className="h-14 bg-white border-b border-[#E0E0E0] flex items-center px-6 md:px-10 sticky top-0 z-50">
        <Link
          to="/"
          className="text-xl font-black italic text-[#1565C0] tracking-tight mr-auto"
        >
          FitZone Gym
        </Link>
        {/* <div className="hidden md:flex items-center gap-8 text-sm text-[#616161] font-medium mr-8">
          {["Classes", "Memberships", "Locations", "Schedule"].map((item) => (
            <span
              key={item}
              className="hover:text-[#212121] cursor-pointer transition"
            >
              {item}
            </span>
          ))}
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
              <Link
                to="/login"
                className="text-sm font-medium text-[#212121] hover:text-[#1565C0] transition px-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium text-[#212121] hover:text-[#1565C0] transition px-2"
              >
                Sign Up
              </Link>
              <a
                href="#trainers"
                className="text-sm font-semibold text-white bg-[#1565C0] hover:bg-[#1152a3] transition px-4 py-2 rounded-[6px]"
              >
                Book Now
              </a>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative py-12 overflow-hidden bg-linear-to-br from-[#1565C0] via-[#1976D2] to-[#1565C0] min-h-[480px] flex items-center">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 70% 50%, #ffffff 0%, transparent 60%)",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-10 w-full py-16 grid md:grid-cols-2 gap-10 items-center">
          {/* Text */}
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
              Book Your
              <br />
              <span className="text-[#90CAF9]">Session Online</span>
            </h1>
            <p className="text-[#BBDEFB] text-base md:text-lg mb-8 max-w-md leading-relaxed">
              Professional trainers, flexible scheduling, and state-of-the-art
              facilities designed for elite performance.
            </p>
            <div className="flex items-center gap-4 flex-wrap">
              <a
                href="#trainers"
                className="h-11 px-6 bg-white text-[#1565C0] font-bold text-sm rounded-[6px] flex items-center hover:bg-[#E3F2FD] transition"
              >
                Book Now
              </a>
              <Link
                to="/login"
                className="h-11 px-6 border-2 border-white text-white font-bold text-sm rounded-[6px] flex items-center hover:bg-white hover:text-[#1565C0] transition"
              >
                Login
              </Link>
            </div>
          </div>

          {/* Hero Image */}
          <div className="hidden md:block relative">
            <div className="rounded-[12px] overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.24)] aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80"
                alt="Elite gym training"
                className="w-full h-full object-cover"
              />
              {/* Overlay tint for cohesion */}
              <div className="absolute inset-0 bg-[#1565C0] opacity-10 rounded-[12px]" />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 bg-white rounded-[8px] shadow-[0_4px_16px_rgba(0,0,0,0.16)] px-4 py-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                <Star className="w-4 h-4 text-[#2E7D32] fill-[#2E7D32]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#212121]">Top Rated</p>
                <p className="text-[10px] text-[#757575]">98% satisfaction</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* ── Stats Bar ── */}
      <section className="bg-[#1A1A2E] mx-24 py-8 px-6 -m-16 z-11 rounded-md">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-6 text-center">
          {[
            { value: "4", label: "Expert Trainers", icon: Users },
            { value: "500+", label: "Sessions Booked", icon: TrendingUp },
            { value: "98%", label: "Satisfaction", icon: Award },
          ].map(({ value, label, icon: Icon }) => (
            <div key={label}>
              <p className="text-3xl font-black text-white mb-1">{value}</p>
              <p className="text-[11px] font-bold tracking-widest text-[#9E9E9E] uppercase">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>
      {/* ── Social Proof ── */}
      <section className="bg-white pt-40 pb-20 px-6 border-b border-[#E0E0E0] ">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-xs font-bold tracking-widest text-[#9E9E9E] uppercase mb-8">
            Trusted by athletes across all disciplines
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  "Best decision I made for my training. Booked my first session in under 2 minutes.",
                name: "James R.",
                role: "Powerlifter",
              },
              {
                quote:
                  "The trainers are world-class. My strength goals are finally being met consistently.",
                name: "Priya M.",
                role: "Fitness Enthusiast",
              },
              {
                quote:
                  "Real-time availability is a game changer. No more back-and-forth scheduling emails.",
                name: "Carlos T.",
                role: "HIIT Athlete",
              },
            ].map(({ quote, name, role }) => (
              <div
                key={name}
                className="bg-[#F8FAFF] rounded-[8px] p-5 border border-[#E3F2FD]"
              >
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 text-amber-400 fill-amber-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-[#424242] leading-relaxed mb-4">
                  "{quote}"
                </p>
                <div>
                  <p className="text-sm font-bold text-[#212121]">{name}</p>
                  <p className="text-xs text-[#9E9E9E]">{role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Meet Our Trainers ── */}
      <section id="trainers" className="py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-[#212121] mb-2">
              Meet Our Trainers
            </h2>
            <div className="w-10 h-1 bg-[#1565C0] rounded-full mx-auto" />
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-[8px] shadow-card p-6 animate-pulse"
                >
                  <div className="w-20 h-20 bg-[#E0E0E0] rounded-full mx-auto mb-4" />
                  <div className="h-4 bg-[#E0E0E0] rounded w-2/3 mx-auto mb-2" />
                  <div className="h-3 bg-[#E0E0E0] rounded w-1/2 mx-auto mb-4" />
                  <div className="h-10 bg-[#E0E0E0] rounded mt-6" />
                </div>
              ))}
            </div>
          ) : staffList.length === 0 ? (
            <p className="text-center text-[#757575]">
              No trainers available at the moment.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {staffList.map((s) => (
                <StaffCard key={s.id} staff={s} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-[#EEEEEE] py-14 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-[#212121] mb-2">
              How It Works
            </h2>
            <p className="text-sm text-[#757575]">
              Get started on your fitness journey in three simple steps
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: UserCheck,
                label: "Choose a Trainer",
                desc: "Browse our roster of elite certified trainers and find the perfect match for your goals.",
              },
              {
                icon: Calendar,
                label: "Pick a Time",
                desc: "View real-time availability and book a slot that fits perfectly into your schedule.",
              },
              {
                icon: Dumbbell,
                label: "Show Up and Train",
                desc: "Arrive at the gym and start your personalized session with expert guidance.",
              },
            ].map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex flex-col items-center text-center gap-3"
              >
                <div className="w-14 h-14 bg-[#E3F2FD] rounded-2xl flex items-center justify-center">
                  <Icon className="w-7 h-7 text-[#1565C0]" />
                </div>
                <h3 className="text-base font-bold text-[#212121]">{label}</h3>
                <p className="text-sm text-[#757575] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-white  border-t border-[#E0E0E0] px-6 md:px-10 pt-10 pb-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <span className="text-xl font-black italic text-[#1565C0] tracking-tight">
              FitZone Gym
            </span>
            <p className="text-sm text-[#757575] mt-3 leading-relaxed max-w-xs">
              We are more than just a gym. We are a high-performance community
              dedicated to pushing physical and mental boundaries through
              professional guidance and architectural precision.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <div className="w-8 h-8 bg-[#F5F5F5] rounded-full flex items-center justify-center hover:bg-[#E3F2FD] cursor-pointer transition">
                <Globe className="w-4 h-4 text-[#616161]" />
              </div>
              <div className="w-8 h-8 bg-[#F5F5F5] rounded-full flex items-center justify-center hover:bg-[#E3F2FD] cursor-pointer transition">
                <Mail className="w-4 h-4 text-[#616161]" />
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-3">
              Location
            </p>
            <p className="text-sm text-[#616161] leading-relaxed">
              122 Performance Way
              <br />
              Athletic District, NY 10012
            </p>
          </div>

          {/* Contact */}
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#9E9E9E] uppercase mb-3">
              Contact
            </p>
            <p className="text-sm text-[#616161]">+1 (555) 000-1234</p>
            <p className="text-sm text-[#616161] mt-1">hello@fitzonegym.com</p>
          </div>
        </div>

        {/* Bottom bar    */}
        <div className="border-t  border-[#E0E0E0] pt-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-[#9E9E9E]">
            © 2026 FitZone Gym. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-[#757575]">
            <span className="hover:text-[#212121] cursor-pointer transition">
              Privacy Policy
            </span>
            <span className="hover:text-[#212121] cursor-pointer transition">
              Terms of Service
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
