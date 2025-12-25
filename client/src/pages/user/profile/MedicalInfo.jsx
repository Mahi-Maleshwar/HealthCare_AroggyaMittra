import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

const MedicalInfo = () => {
  const { auth, setAuth, logout } = useAuth();
  const [medical, setMedical] = useState(null);
  const [saving, setSaving] = useState(false);

  const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    if (!auth?.user) return;

    setMedical({
      height: auth.user.medical?.height || "",
      weight: auth.user.medical?.weight || "",
      allergies: (auth.user.medical?.allergies || []).join(", "),
      existingConditions: (auth.user.medical?.existingConditions || []).join(", "),
      currentMedications: (auth.user.medical?.currentMedications || []).join(", "),
      smoking: auth.user.medical?.smoking || "No",
      alcohol: auth.user.medical?.alcohol || "No",
    });
  }, [auth.user]);

  if (!auth?.user || !medical) return <p>Loading...</p>;

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = { ...medical };
      const { data } = await axios.put(`${BASE_URL}/api/auth/medical`, payload, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });

      setAuth(prev => ({ ...prev, user: data.user }));
      alert("Medical info updated successfully!");
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) logout();
      else alert(err.response?.data?.message || "Failed to update medical info");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
      onSubmit={e => {
        e.preventDefault();
        handleSave();
      }}
    >
      <Input
        label="Height (cm)"
        value={medical.height}
        onChange={e => setMedical({ ...medical, height: e.target.value })}
      />
      <Input
        label="Weight (kg)"
        value={medical.weight}
        onChange={e => setMedical({ ...medical, weight: e.target.value })}
      />
      <Input
        label="Allergies (comma separated)"
        value={medical.allergies}
        onChange={e => setMedical({ ...medical, allergies: e.target.value })}
      />
      <Input
        label="Existing Conditions"
        value={medical.existingConditions}
        onChange={e => setMedical({ ...medical, existingConditions: e.target.value })}
      />
      <Input
        label="Current Medications"
        value={medical.currentMedications}
        onChange={e => setMedical({ ...medical, currentMedications: e.target.value })}
      />

      <Select
        label="Smoking"
        value={medical.smoking}
        onChange={e => setMedical({ ...medical, smoking: e.target.value })}
      >
        <option>No</option>
        <option>Yes</option>
      </Select>

      <Select
        label="Alcohol"
        value={medical.alcohol}
        onChange={e => setMedical({ ...medical, alcohol: e.target.value })}
      >
        <option>No</option>
        <option>Yes</option>
      </Select>

      <div className="col-span-full mt-4">
        <button
          disabled={saving}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Medical Info"}
        </button>
      </div>
    </form>
  );
};

const Input = ({ label, value, onChange }) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    <input
      className="w-full border rounded px-3 py-2"
      value={value}
      onChange={onChange}
      placeholder={label}
    />
  </div>
);

const Select = ({ label, value, onChange, children }) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    <select className="w-full border rounded px-3 py-2" value={value} onChange={onChange}>
      {children}
    </select>
  </div>
);

export default MedicalInfo;
