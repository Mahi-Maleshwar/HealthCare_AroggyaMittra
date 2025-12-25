import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchPendingDoctors(token);
  }, [navigate]);

  const fetchPendingDoctors = async (token) => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/auth/admin/pending-doctors",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        navigate("/admin/login");
      }
    }
  };

  const fetchDoctorDetails = async (doctorId) => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get(
        `http://localhost:5000/api/auth/admin/doctor/${doctorId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("Doctor details:", res.data); // Debug log
      console.log("Hospital ID URL:", res.data.hospitalIdUrl); // Debug log
      console.log("Bonafide URL:", res.data.bonafideUrl); // Debug log
      setSelectedDoctor(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch doctor details");
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm("Are you sure you want to approve this doctor?")) {
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      await axios.post(
        "http://localhost:5000/api/auth/admin/approve-doctor",
        { doctorId: id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Doctor approved! Email sent with DIS ID and password setup link.");
      setSelectedDoctor(null);
      fetchPendingDoctors(token);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Approval failed");
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={() => {
            localStorage.removeItem("adminToken");
            logout();
            navigate("/admin/login");
          }}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Doctors List */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Pending Doctor Requests</h2>
          {doctors.length === 0 ? (
            <p className="text-gray-500">No pending doctor requests</p>
          ) : (
            <div className="space-y-2">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className={`border rounded p-4 cursor-pointer hover:bg-gray-50 ${
                    selectedDoctor?._id === doc._id ? "bg-blue-50 border-blue-500" : ""
                  }`}
                  onClick={() => fetchDoctorDetails(doc._id)}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <p className="font-semibold">{doc.userId.fullName}</p>
                      <p className="text-sm text-gray-600">{doc.userId.email}</p>
                      <p className="text-sm text-gray-600">{doc.hospitalName}</p>
                      <div className="mt-2 flex gap-2">
                        {doc.hospitalIdUrl ? (
                          <a
                            href={doc.hospitalIdUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                          >
                            Hospital ID
                          </a>
                        ) : (
                          <span className="text-xs text-red-600">No Hospital ID</span>
                        )}
                        {doc.bonafideUrl ? (
                          <a
                            href={doc.bonafideUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                          >
                            Bonafide
                          </a>
                        ) : (
                          <span className="text-xs text-red-600">No Bonafide</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApprove(doc._id);
                      }}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm ml-2"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Doctor Details */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Doctor Details</h2>
          {selectedDoctor ? (
            <div className="border rounded p-4 bg-white">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Full Name</p>
                  <p className="font-semibold">{selectedDoctor.userId.fullName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-semibold">{selectedDoctor.userId.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold">{selectedDoctor.userId.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Hospital Name</p>
                  <p className="font-semibold">{selectedDoctor.hospitalName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">License Number</p>
                  <p className="font-semibold">{selectedDoctor.licenseNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Aadhaar Number</p>
                  <p className="font-semibold">{selectedDoctor.aadhaar}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium mb-2">Hospital ID Card</p>
                  {selectedDoctor.hospitalIdUrl ? (
                    <div className="space-y-2">
                      <a
                        href={selectedDoctor.hospitalIdUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      >
                        View Hospital ID Card
                      </a>
                      <div className="mt-2">
                        <img
                          src={selectedDoctor.hospitalIdUrl}
                          alt="Hospital ID Card"
                          className="max-w-full h-auto border rounded shadow-sm"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "block";
                          }}
                        />
                        <p className="text-xs text-gray-500 mt-1" style={{ display: "none" }}>
                          Image preview not available. Click link to view.
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 break-all">{selectedDoctor.hospitalIdUrl}</p>
                    </div>
                  ) : (
                    <p className="text-red-600 text-sm">⚠️ Hospital ID Card URL not available</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-medium mb-2">Bonafide Certificate</p>
                  {selectedDoctor.bonafideUrl ? (
                    <div className="space-y-2">
                      <a
                        href={selectedDoctor.bonafideUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                      >
                        View Bonafide Certificate
                      </a>
                      <div className="mt-2">
                        <img
                          src={selectedDoctor.bonafideUrl}
                          alt="Bonafide Certificate"
                          className="max-w-full h-auto border rounded shadow-sm"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "block";
                          }}
                        />
                        <p className="text-xs text-gray-500 mt-1" style={{ display: "none" }}>
                          Image preview not available. Click link to view.
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 break-all">{selectedDoctor.bonafideUrl}</p>
                    </div>
                  ) : (
                    <p className="text-red-600 text-sm">⚠️ Bonafide Certificate URL not available</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="font-semibold capitalize">{selectedDoctor.status}</p>
                </div>
                {selectedDoctor.disId && (
                  <div>
                    <p className="text-sm text-gray-600">DIS ID</p>
                    <p className="font-semibold">{selectedDoctor.disId}</p>
                  </div>
                )}
                <button
                  onClick={() => handleApprove(selectedDoctor._id)}
                  className="w-full bg-green-600 text-white py-2 rounded mt-4"
                >
                  Approve Doctor
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Select a doctor to view details</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
