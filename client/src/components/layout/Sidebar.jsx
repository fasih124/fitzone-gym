import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  Settings,
  Users,
  BarChart2,
  BookOpen,
  UserCheck,
  X,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";

const customerLinks = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/my-appointments", icon: Calendar, label: "My Appointments" },
  { to: "/profile", icon: UserCheck, label: "Profile" },
];

const staffLinks = [
  { to: "/staff/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/staff/schedule", icon: Calendar, label: "Schedule" },
  { to: "/staff/availability", icon: Clock, label: "Availability" },
];

const adminLinks = [
  { to: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/bookings", icon: BookOpen, label: "Bookings" },
  { to: "/admin/staff", icon: Users, label: "Staff" },
  { to: "/admin/customers", icon: UserCheck, label: "Customers" },
  { to: "/admin/analytics", icon: BarChart2, label: "Analytics" },
  { to: "/admin/settings", icon: Settings, label: "Settings" },
];

const linksByRole = {
  customer: customerLinks,
  staff: staffLinks,
  admin: adminLinks,
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const links = linksByRole[user?.role] ?? [];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-white  border-r 
                         border-border z-50 flex flex-col transition-transform 
                         duration-300 ease-in-out
                         ${isOpen ? "translate-x-0" : "-translate-x-full"}
                         lg:translate-x-0 lg:static lg:z-auto`}
      >
        {/* Mobile close button */}
        <div
          className="flex items-center justify-between p-4 border-b 
                        border-border lg:hidden"
        >
          <span className="font-semibold text-text-primary">Menu</span>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X size={18} />
          </button>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-border">
          <p className="text-sm font-semibold text-text-primary truncate">
            {user?.name}
          </p>
          <p className="text-xs text-text-secondary capitalize">{user?.role}</p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-card text-sm 
                 font-medium transition-colors
                 ${
                   isActive
                     ? "bg-primary-light text-primary"
                     : "text-text-secondary hover:bg-gray-50 hover:text-text-primary"
                 }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
