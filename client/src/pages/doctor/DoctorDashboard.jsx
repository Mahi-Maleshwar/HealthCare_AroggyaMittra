import {
  CalendarCheck,
  Users,
  FileText,
  Stethoscope,
} from "lucide-react";
import DashboardCard from "./components/DashboardCard";

const DoctorDashboard = () => {
  return (
    <div className="min-h-full bg-slate-100 p-6">
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">
          Welcome, Doctor 👋
        </h1>
        <p className="text-slate-500 mt-1">
          Here’s your daily healthcare overview
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Today Appointments"
          value="12"
          icon={CalendarCheck}
          color="bg-emerald-500"
        />
        <DashboardCard
          title="Total Patients"
          value="248"
          icon={Users}
          color="bg-emerald-400"
        />
        <DashboardCard
          title="Reports Uploaded"
          value="86"
          icon={FileText}
          color="bg-emerald-500"
        />
        <DashboardCard
          title="Profile Status"
          value="Approved"
          icon={Stethoscope}
          color="bg-emerald-400"
        />
      </div>

      {/* Future Sections */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Appointments */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Upcoming Appointments
          </h2>
          <p className="text-slate-500">
            No appointments scheduled for today.
          </p>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Notifications
          </h2>
          <p className="text-slate-500">
            You’re all caught up 🎉
          </p>
        </div>

      </div>
    </div>
  );
};

export default DoctorDashboard;
