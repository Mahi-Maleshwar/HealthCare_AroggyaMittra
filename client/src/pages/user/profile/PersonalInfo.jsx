import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";

const PersonalInfo = () => {
  const { auth, logout, setAuth } = useAuth();
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);

  const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

useEffect(() => {
  if (!auth.user) return;

  setProfile({
    fullName: auth.user.fullName,
    email: auth.user.email,
    phone: auth.user.phone,
    gender: auth.user.gender || "",
    dob: auth.user.dob ? auth.user.dob.split("T")[0] : "",
    bloodGroup: auth.user.bloodGroup || "",
    location: auth.user.location || "",
    emergencyContact: auth.user.emergencyContact || "",
  });
}, [auth.user]);

  if (!auth.isAuthenticated) return <p>Loading...</p>;
if (!profile) return <p>Loading...</p>;

  const handleSave = async () => {
    try {
      setSaving(true);

      const payload = {
        gender: profile.gender,
        dob: profile.dob,
        bloodGroup: profile.bloodGroup,
        location: profile.location,
        emergencyContact: profile.emergencyContact,
      };

      const { data } = await axios.put(`${BASE_URL}/api/auth/profile`, payload, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });

      // Update AuthContext properly
      setAuth((prev) => ({
        ...prev,
        user: data.user, // use backend response
      }));

      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        logout();
      } else {
        alert(err.response?.data?.message || "Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
    >
      <Input label="Full Name" value={profile.fullName} disabled />
      <Input label="Email" value={profile.email} disabled />
      <Input label="Phone Number" value={profile.phone} disabled />

      <Select
        label="Gender"
        value={profile.gender}
        onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
      >
        <option value="">Select</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
      </Select>

      <Input
        type="date"
        label="Date of Birth"
        value={profile.dob}
        onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
      />
      <Select
        label="Blood Group"
        value={profile.bloodGroup}
        onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
      >
        <option value="">Select</option>
        <option value="A+">A+</option>
        <option value="A-">A-</option>
        <option value="B+">B+</option>
        <option value="B-">B-</option>
        <option value="AB+">AB+</option>
        <option value="AB-">AB-</option>
        <option value="O+">O+</option>
        <option value="O-">O-</option>
      </Select>

      <Input
        label="City"
        value={profile.location}
        onChange={(e) => setProfile({ ...profile, location: e.target.value })}
      />

      <Input
        label="Emergency Contact"
        value={profile.emergencyContact}
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={10}
        onChange={(e) => {
          const value = e.target.value.replace(/\D/g, "").slice(0, 10);
          setProfile({ ...profile, emergencyContact: value });
        }}
      />

      <div className="col-span-full mt-4">
        <button
          disabled={saving}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default PersonalInfo;
