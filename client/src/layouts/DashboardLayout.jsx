import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Header from "../pages/user/components/Header";
import Sidebar from "../pages/user/components/Sidebar";
import DoctorSidebar from "../pages/doctor/components/DoctorSidebar";
import AdminSidebar from "../pages/admin/components/AdminSidebar"; // optional

const DashboardLayout = () => {
  const { auth } = useAuth();

  const renderSidebar = () => {
    switch (auth.role) {
      case "doctor":
        return <DoctorSidebar />;
      case "admin":
        return <AdminSidebar />; // or DoctorSidebar if same
      case "user":
      default:
        return <Sidebar />;
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <Header />

      {/* Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Dynamic Sidebar */}
        {renderSidebar()}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
