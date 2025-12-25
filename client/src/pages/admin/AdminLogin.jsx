import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("CREDENTIALS"); // CREDENTIALS | OTP
  const [adminId, setAdminId] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  // STEP 1: Login with email + password
  const handleLogin = async () => {
    if (!email || !password) {
      alert("Email and password are required");
      return;
    }

    if (!email.endsWith("@gmail.com")) {
      alert("Email must end with @gmail.com");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/admin/login",
        { email, password }
      );

      setAdminId(res.data.adminId);
      setStep("OTP");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Invalid admin credentials");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOTP = async () => {
    if (!/^\d{6}$/.test(otp)) {
      alert("OTP must be 6 digits");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/admin/verify-otp",
        { adminId, otp }
      );

      // Save token
      localStorage.setItem("adminToken", res.data.token);

      // Update global auth state
      login({
        token: res.data.token,
        role: "admin",
        userName: "Admin",
      });

      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="w-96 bg-white p-6 shadow rounded-lg">
        <h2 className="text-2xl font-bold mb-4 text-center">Admin Login</h2>

        {step === "CREDENTIALS" ? (
          <>
            <input
              type="email"
              placeholder="Email (@gmail.com)"
              className="w-full border p-2 mb-3 rounded"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full border p-2 mb-3 rounded"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50"
            >
              {loading ? "Sending OTP..." : "Login & Send OTP"}
            </button>
          </>
        ) : (
          <>
            <p className="text-center text-gray-600 mb-4">
              Enter the 6-digit OTP sent to your email
            </p>

            <input
              type="text"
              maxLength={6}
              inputMode="numeric"
              placeholder="******"
              className="w-full border p-2 mb-3 rounded text-center text-2xl tracking-widest"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />

            <button
              onClick={handleVerifyOTP}
              disabled={loading || otp.length !== 6}
              className="w-full bg-green-600 text-white py-2 rounded disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>

            <button
              onClick={() => {
                setStep("CREDENTIALS");
                setOtp("");
              }}
              className="w-full mt-2 text-gray-600"
            >
              Back
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;
