import { Routes, Route } from "react-router-dom";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Home from "../pages/Home";

import UserDashboard from "../pages/user/UserDashboard";
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLogin from "../pages/admin/AdminLogin";
import PendingApproval from "../pages/doctor/PendingApproval";
import SetPassword from "../pages/doctor/SetPassword";

import MainLayout from "../layouts/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import UserProfile from "../pages/user/profile/UserProfile";
import DoctorProfile from "../pages/doctor/profile/DoctorProfile";

const AppRoutes = () => {
  return (
    <Routes>
      {/* -------- PUBLIC LAYOUT -------- */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/doctor/set-password" element={<SetPassword />} />
      </Route>

      {/* -------- DASHBOARD LAYOUT -------- */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* User */}
        <Route
          path="/user/dashboard"
          element={
            <RoleRoute allowedRoles={["user"]}>
              <UserDashboard />
            </RoleRoute>
          }
        />

        {/* Doctor */}
        <Route
          path="/doctor/dashboard"
          element={
            <RoleRoute allowedRoles={["doctor"]}>
              <DoctorDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="/doctor/pending"
          element={
            <RoleRoute allowedRoles={["doctor"]}>
              <PendingApproval />
            </RoleRoute>
          }
        />

       
  {/* ---------------- DOCTOR ---------------- */}
   
    <Route path="/doctor/profile" element={<RoleRoute allowedRoles={["doctor"]}><DoctorProfile /></RoleRoute> } />

        <Route
          path="/user/profile"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={["user"]}>
                <UserProfile />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleRoute>
          }
        />
      </Route>


    </Routes>
  );
};

export default AppRoutes;
