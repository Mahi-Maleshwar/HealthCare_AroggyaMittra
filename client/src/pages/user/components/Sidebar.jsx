import { NavLink } from "react-router-dom";
import { FaTachometerAlt, FaCalendarAlt, FaUserMd, FaFileAlt, FaUser } from "react-icons/fa";

const Sidebar = () => {
  const links = [
    { name: "Dashboard", path: "/user/dashboard", icon: <FaTachometerAlt /> },
    { name: "Appointments", path: "/user/appointments", icon: <FaCalendarAlt /> },
    { name: "Doctors", path: "/user/doctors", icon: <FaUserMd /> },
    { name: "Reports", path: "/user/reports", icon: <FaFileAlt /> },
    { name: "Profile", path: "/user/profile", icon: <FaUser /> },
  ];

  return (
    <aside className="flex flex-col bg-white shadow-lg h-full
                       w-20 md:w-20 lg:w-64
                       shrink-0">
      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 flex flex-col items-center lg:items-stretch space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
              ${isActive ? "bg-green-100 text-green-700 font-semibold shadow-inner" : "text-gray-700 hover:bg-green-50 hover:text-green-700"}
              justify-center lg:justify-start w-full`
            }
          >
            <span className="text-lg">{link.icon}</span>
            {/* Show text only on lg */}
            <span className="hidden lg:inline">{link.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer (optional) */}
      <div className="px-4 py-4 text-sm font-semibold text-gray-500 text-center  hidden lg:block">
        &copy; 2025 Aroggya
      </div>
    </aside>
  );
};

export default Sidebar;
