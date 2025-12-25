import { useEffect, useState } from "react";
import axios from "axios";
import {
  User,
  Briefcase,
  Home,
  Calendar,
  FileText,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

const sections = [
  { key: "basic", title: "Basic Info", icon: User },
  { key: "professional", title: "Professional Info", icon: Briefcase },
  { key: "clinic", title: "Clinic Info", icon: Home },
  { key: "availability", title: "Availability", icon: Calendar },
  { key: "verification", title: "Verification", icon: FileText },
];

const DoctorProfile = () => {
  const { auth } = useAuth();

  const [profile, setProfile] = useState({
    basic: {
      fullName: "",
      gender: "",
      languages: [],
      profilePhoto: null,
      profilePhotoURL: null,
    },
    professional: {
      specialization: "",
      subSpecializations: [],
      experienceYears: "",
      qualifications: [],
      medicalCouncilRegNo: "",
    },
    clinic: {
      clinicName: "",
      clinicAddress: "",
      city: "",
      state: "",
      pincode: "",
      consultationModes: [],
      consultationFee: "",
    },
    availability: {
      availableDays: [],
      timeSlots: [],
      emergencyAvailable: false,
    },
    verification: {
      licenseNumber: "",
      licenseDocument: null,
      licenseDocumentURL: null,
      aadhaarNumber: "",
      approvalStatus: "pending",
    },
  });

  const [loadingSection, setLoadingSection] = useState({});

  /* ================= FETCH PROFILE ================= */
  useEffect(() => {
    if (!auth?.token) return;

    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/doctor/profile`,
          {
            headers: {
              Authorization: `Bearer ${auth.token}`,
            },
          }
        );

        const d = res.data.doctorProfile;

        setProfile({
          basic: {
            fullName: d.fullName || "",
            gender: d.gender || "",
            languages: d.languages || [],
            profilePhoto: null,
            profilePhotoURL: d.profilePhoto || null,
          },
          professional: {
            specialization: d.specialization || "",
            subSpecializations: d.subSpecializations || [],
            experienceYears: d.experienceYears || "",
            qualifications: d.qualifications || [],
            medicalCouncilRegNo: d.medicalCouncilRegNo || "",
          },
          clinic: {
            clinicName: d.hospitalName || "",
            clinicAddress: d.clinicAddress || "",
            city: d.city || "",
            state: d.state || "",
            pincode: d.pincode || "",
            consultationModes: d.consultationModes || [],
            consultationFee: d.consultationFee || "",
          },
          availability: {
            availableDays: d.availableDays || [],
            timeSlots: d.timeSlots || [],
            emergencyAvailable: d.emergencyAvailable || false,
          },
          verification: {
            licenseNumber: d.licenseNumber || "",
            licenseDocument: null,
            licenseDocumentURL: d.licenseDocument || null,
            aadhaarNumber: d.aadhaar || "",
            approvalStatus: d.status || "pending",
          },
        });
      } catch (err) {
        console.error(err);
        alert("Failed to fetch doctor profile");
      }
    };

    fetchProfile();
  }, [auth?.token]);

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (section, field, value) => {
    setProfile((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  /* ================= SAVE SECTION ================= */
  const handleSaveSection = async (section) => {
    setLoadingSection((p) => ({ ...p, [section]: true }));

    try {
      const formData = new FormData();
      const data = profile[section];

      Object.entries(data).forEach(([key, value]) => {
        if (value === null || value === "") return;

        if (Array.isArray(value)) {
          formData.append(key, value.join(","));
        } else if (value instanceof File) {
          formData.append(key, value);
        } else if (key === "aadhaarNumber") {
          formData.append("aadhaar", value);
        } else if (key === "clinicName") {
          formData.append("clinicName", value);
        } else {
          formData.append(key, value);
        }
      });

      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/doctor/profile/${section}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert(`${section} updated successfully`);
    } catch (err) {
      console.error(err);
      alert(`Failed to update ${section}`);
    } finally {
      setLoadingSection((p) => ({ ...p, [section]: false }));
    }
  };

  /* ================= UI ================= */
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-green-600 mb-6">
        Doctor Profile
      </h1>

      {sections.map(({ key, title, icon: Icon }) => (
        <div
          key={key}
          className="bg-white shadow-md rounded-lg p-6 mb-6 border-l-4 border-green-500"
        >
          <div className="flex items-center mb-4">
            <Icon className="w-6 h-6 text-green-500 mr-2" />
            <h2 className="text-xl font-semibold">{title}</h2>
          </div>

          {/* BASIC */}
          {key === "basic" && (
            <div className="grid md:grid-cols-2 gap-4">
              <input
                value={profile.basic.fullName}
                onChange={(e) =>
                  handleChange("basic", "fullName", e.target.value)
                }
                placeholder="Full Name"
                className="border p-3 rounded"
              />
              <select
                value={profile.basic.gender}
                onChange={(e) =>
                  handleChange("basic", "gender", e.target.value)
                }
                className="border p-3 rounded"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <input
                value={profile.basic.languages.join(", ")}
                onChange={(e) =>
                  handleChange(
                    "basic",
                    "languages",
                    e.target.value.split(",").map((l) => l.trim())
                  )
                }
                placeholder="Languages"
                className="border p-3 rounded"
              />
              <input
                type="file"
                onChange={(e) =>
                  handleChange(
                    "basic",
                    "profilePhoto",
                    e.target.files[0]
                  )
                }
                className="border p-2 rounded"
              />
            </div>
          )}

          {/* PROFESSIONAL */}
          {key === "professional" && (
            <div className="grid md:grid-cols-2 gap-4">
              <input
                value={profile.professional.specialization}
                onChange={(e) =>
                  handleChange(
                    "professional",
                    "specialization",
                    e.target.value
                  )
                }
                placeholder="Specialization"
                className="border p-3 rounded"
              />
              <input
                value={profile.professional.subSpecializations.join(", ")}
                onChange={(e) =>
                  handleChange(
                    "professional",
                    "subSpecializations",
                    e.target.value.split(",").map((l) => l.trim())
                  )
                }
                placeholder="Sub Specializations"
                className="border p-3 rounded"
              />
              <input
                type="number"
                value={profile.professional.experienceYears}
                onChange={(e) =>
                  handleChange(
                    "professional",
                    "experienceYears",
                    e.target.value
                  )
                }
                placeholder="Experience Years"
                className="border p-3 rounded"
              />
              <input
                value={profile.professional.qualifications.join(", ")}
                onChange={(e) =>
                  handleChange(
                    "professional",
                    "qualifications",
                    e.target.value.split(",").map((l) => l.trim())
                  )
                }
                placeholder="Qualifications"
                className="border p-3 rounded"
              />
            </div>
          )}

          {/* CLINIC */}
          {key === "clinic" && (
            <div className="grid md:grid-cols-2 gap-4">
              <input
                value={profile.clinic.clinicName}
                onChange={(e) =>
                  handleChange("clinic", "clinicName", e.target.value)
                }
                placeholder="Clinic Name"
                className="border p-3 rounded"
              />
              <input
                value={profile.clinic.city}
                onChange={(e) =>
                  handleChange("clinic", "city", e.target.value)
                }
                placeholder="City"
                className="border p-3 rounded"
              />
            </div>
          )}

          {/* AVAILABILITY */}
          {key === "availability" && (
            <div className="grid md:grid-cols-2 gap-4">
              <input
                value={profile.availability.availableDays.join(", ")}
                onChange={(e) =>
                  handleChange(
                    "availability",
                    "availableDays",
                    e.target.value.split(",").map((l) => l.trim())
                  )
                }
                placeholder="Available Days"
                className="border p-3 rounded"
              />
              <input
                value={profile.availability.timeSlots.join(", ")}
                onChange={(e) =>
                  handleChange(
                    "availability",
                    "timeSlots",
                    e.target.value.split(",").map((l) => l.trim())
                  )
                }
                placeholder="Time Slots"
                className="border p-3 rounded"
              />
            </div>
          )}

          {/* VERIFICATION */}
          {key === "verification" && (
            <div className="grid md:grid-cols-2 gap-4">
              <input
                value={profile.verification.licenseNumber}
                onChange={(e) =>
                  handleChange(
                    "verification",
                    "licenseNumber",
                    e.target.value
                  )
                }
                placeholder="License Number"
                className="border p-3 rounded"
              />
              <input
                value={profile.verification.aadhaarNumber}
                onChange={(e) =>
                  handleChange(
                    "verification",
                    "aadhaarNumber",
                    e.target.value
                  )
                }
                placeholder="Aadhaar Number"
                className="border p-3 rounded"
              />
            </div>
          )}

          <button
            onClick={() => handleSaveSection(key)}
            disabled={loadingSection[key]}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded"
          >
            {loadingSection[key] ? "Saving..." : "Save Section"}
          </button>
        </div>
      ))}
    </div>
  );
};

export default DoctorProfile;
