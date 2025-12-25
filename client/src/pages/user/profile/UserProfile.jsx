import { useState } from "react";
import PersonalInfo from "./PersonalInfo";
import MedicalInfo from "./MedicalInfo";
import MedicalReports from "./MedicalReports";

const tabs = ["Personal Info", "Medical Info", "Medical Reports"];

const UserProfile = () => {
  const [activeTab, setActiveTab] = useState("Personal Info");

  return (
    <div className="bg-white rounded-xl shadow p-6">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>

      {/* Tabs */}
      <div className="flex gap-4 border-b mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 font-medium ${
              activeTab === tab
                ? "border-b-2 border-green-600 text-green-600"
                : "text-gray-500"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "Personal Info" && <PersonalInfo />}
      {activeTab === "Medical Info" && <MedicalInfo />}
      {activeTab === "Medical Reports" && <MedicalReports />}
    </div>
  );
};

export default UserProfile;
