import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";

const MedicalReports = () => {
  const { auth } = useAuth();
  const [existingReports, setExistingReports] = useState([]);
  const [newReports, setNewReports] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Fetch existing medical reports
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/auth/medical-reports`,
          { headers: { Authorization: `Bearer ${auth.token}` } }
        );
        setExistingReports(data.medicalReports || []);
      } catch (err) {
        console.error("Failed to fetch medical reports", err);
      }
    };
    fetchReports();
  }, [auth.token]);

  // Add new file
  const handleAddReport = e => {
    const file = e.target.files[0];
    if (!file) return;
    setNewReports([...newReports, { file, description: "" }]);
  };

  // Update description
  const handleDescriptionChange = (index, value) => {
    const updated = [...newReports];
    updated[index].description = value;
    setNewReports(updated);
  };

  // Remove new report
  const handleRemoveNew = index => {
    const updated = [...newReports];
    updated.splice(index, 1);
    setNewReports(updated);
  };

  // Upload new reports
  const handleUpload = async () => {
    if (!newReports.length) return alert("Select files first");
    setUploading(true);

    try {
      const formData = new FormData();
      newReports.forEach(r => formData.append("reports", r.file));
      newReports.forEach(r => formData.append("descriptions", r.description));

      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/medical-reports`,
        formData,
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );

      alert("Medical reports uploaded successfully!");
      setExistingReports(data.medicalReports || []);
      setNewReports([]);
    } catch (err) {
      console.error(err);
      alert("Failed to upload medical reports");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {/* Upload Section */}
      <div className="border-dashed border-2 rounded p-6 text-center mb-6">
        <input type="file" className="hidden" id="upload" onChange={handleAddReport} />
        <label htmlFor="upload" className="cursor-pointer text-green-600 font-medium">
          Upload Medical Report
        </label>
        <p className="text-sm text-gray-500 mt-1">PDF / JPG / PNG</p>
      </div>

      {/* New Reports */}
      {newReports.length > 0 && (
        <div className="space-y-3 mb-4">
          {newReports.map((report, idx) => (
            <div key={idx} className="flex items-center justify-between border p-3 rounded">
              <input
                type="text"
                placeholder="Description (e.g., Blood Test)"
                value={report.description}
                onChange={e => handleDescriptionChange(idx, e.target.value)}
                className="border px-2 py-1 flex-1 mr-3"
              />
              <span className="text-sm text-gray-500 mr-3">{report.file.name}</span>
              <button className="text-red-500 text-sm mr-3" onClick={() => handleRemoveNew(idx)}>
                Delete
              </button>
              <button className="text-blue-600 text-sm" onClick={() => window.open(URL.createObjectURL(report.file))}>
                View
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Existing Reports */}
      {existingReports.length > 0 && (
        <div className="space-y-3 mb-4">
          {existingReports.map((report, idx) => (
            <div key={report._id || idx} className="flex items-center justify-between border p-3 rounded bg-gray-50">
              <span className="font-medium">{report.description}</span>
              <button className="text-blue-600 text-sm" onClick={() => window.open(report.fileUrl, "_blank")}>
                View
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={uploading || newReports.length === 0}
        className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded disabled:opacity-50"
      >
        {uploading ? "Uploading..." : "Save Medical Reports"}
      </button>
    </div>
  );
};

export default MedicalReports;
