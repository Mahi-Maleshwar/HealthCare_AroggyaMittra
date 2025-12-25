import { Search, UserCircle, LogOut, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import logo from '../../../assets/logo.png'
const Header = ({ toggleSidebar }) => {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const displayName =
    auth?.user?.fullName ||
    auth?.user?.name ||
    auth?.user?.userName ||
    "User";

  const displayRole = auth?.role || "user";

  return (
    <header className="w-full bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-50">
      
      {/* LEFT: Hamburger (mobile) + Brand */}
      <div className="flex items-center gap-3">
        {/* Hamburger only on small screens */}
        <button
          className="lg:hidden p-1 text-gray-700 hover:bg-gray-100 rounded-md"
          onClick={toggleSidebar}
        >
          <Menu size={24} />
        </button>
        <img src={logo} className="h-12 w-auto"/>
        {/* Brand name */}
        <div className="flex flex-col">
        <h1 className="text-lg font-bold text-green-700">AROGGYA MITTRA</h1>
        <h1 className="text-sm text-gray-500">Bridging HealthCare Gaps</h1>
      </div>
      </div>

      {/* CENTER: Search (desktop only) */}
      <div className="hidden lg:flex flex-1 mx-6 pl-10">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search services..."
            className="border pl-10 pr-4 py-2 rounded-md w-150 focus:outline-none focus:ring-1 focus:ring-green-500"
          />
        </div>
      </div>

      {/* RIGHT: User info + Logout */}
      <div className="flex items-center gap-4">
        {/* User info (hide on very small screens) */}
        <div className="hidden sm:flex items-center gap-3">
          <UserCircle size={38} className="text-gray-600" />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-gray-800">{displayName}</p>
            <p className="text-xs text-gray-500 capitalize">{displayRole}</p>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={() => {
            logout();
            navigate("/auth/login");
          }}
          className="text-red-600 hover:text-red-700"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

export default Header;
