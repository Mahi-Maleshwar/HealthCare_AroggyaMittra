import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";

const Header = () => {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  return (
    <header className="w-full bg-white shadow-md px-8 py-4">
      <div className="flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="Aroggya Mittra Logo"
            className="h-16 w-auto object-contain scale-125"
          />
          <div className="leading-tight">
            <h1 className="text-2xl pl-2 md:text-3xl font-bold text-green-700">
              AROGGYA MITTRA
            </h1>
            <p className="text-sm pl-2 md:text-base text-gray-600">
              Bridging HealthCare Gaps
            </p>
          </div>
        </div>

        {/* Navigation / Auth */}
        {!auth.isAuthenticated ? (
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="font-medium hover:text-green-600 cursor-pointer hidden md:block"
            >
              Home
            </Link>
            <span className="font-medium hover:text-green-600 cursor-pointer hidden md:block">
              About
            </span>
            <span className="font-medium hover:text-green-600 cursor-pointer hidden md:block">
              Services
            </span>
            <span className="font-medium hover:text-green-600 cursor-pointer hidden md:block">
              Contact
            </span>

            <Link to="/auth/login">
              <button className="px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50">
                Login
              </button>
            </Link>
            <Link to="/auth/register">
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                SignUp
              </button>
            </Link>
          </div>
        ) : (
          <div className="relative flex items-center gap-3">
            {/* Left: Name, Role, Hospital ID */}
            <div className="text-right mr-2">
              <div className="font-semibold">
                {auth.userName || "User Name"}
              </div>
              <div className="text-sm text-gray-500">{auth.role}</div>
              {auth.role === "doctor" && auth.hospitalId && (
                <div className="text-sm text-gray-400">{auth.hospitalId}</div>
              )}
            </div>

            {/* Profile Icon */}
            <div
              className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center cursor-pointer"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="text-white font-bold">
                {(auth.userName || "U")[0].toUpperCase()}
              </span>
            </div>

            {/* Dropdown */}
            {menuOpen && (
              <div className="absolute right-0 mt-12 w-48 bg-white border rounded shadow-lg z-50">
                <div className="px-4 py-3 border-b">
                  <div className="font-semibold">
                    {`Welcome, ${auth.userName || "User Name"}`}
                  </div>

                  <div className="text-sm text-gray-500">{auth.role}</div>
                  {auth.role === "doctor" && auth.hospitalId && (
                    <div className="text-xs text-gray-400">
                      {auth.hospitalId}
                    </div>
                  )}
                </div>
                <ul>
                  <li
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => navigate("/profile")}
                  >
                    Your Info
                  </li>
                  <li
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={handleLogout}
                  >
                    Logout
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
