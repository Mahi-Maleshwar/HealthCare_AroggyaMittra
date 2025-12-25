import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  CalendarCheck,
  Users,
  FileText,
  LogOut,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/doctor/dashboard", icon: LayoutDashboard },
  { name: "My Profile", path: "/doctor/profile", icon: User },
  { name: "Appointments", path: "/doctor/appointments", icon: CalendarCheck },
  { name: "Patients", path: "/doctor/patients", icon: Users },
  { name: "Reports", path: "/doctor/reports", icon: FileText },
];

const DoctorSidebar = () => {
  return (
    <aside className="w-64 h-screen bg-slate-900/60 backdrop-blur-md border-r border-white/10 flex flex-col">
      
      {/* Logo / Title */}
      <div className="px-6 py-5 border-b border-white/10">
        <h1 className="text-white text-xl font-semibold tracking-wide">
          Doctor Panel
        </h1>
        <p className="text-slate-300 text-sm mt-1">
          Healthcare Workspace
        </p>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
              ${
                isActive
                  ? "bg-emerald-500/20 text-white"
                  : "text-slate-300 hover:bg-emerald-400/15 hover:text-white"
              }`
            }
          >
            {/* Left Indicator */}
            <span
              className={({ isActive }) =>
                `absolute left-0 top-2 bottom-2 w-1 rounded-full transition-all
                ${isActive ? "bg-emerald-500" : "bg-transparent"}`
              }
            />

            <Icon className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300 transition" />
            <span className="font-medium">{name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-4 py-4 border-t border-white/10">
        <button
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl
          text-slate-300 hover:bg-red-500/15 hover:text-white transition"
        >
          <LogOut className="w-5 h-5 text-red-400" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default DoctorSidebar;
