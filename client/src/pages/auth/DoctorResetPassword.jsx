import { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, ArrowLeft } from "lucide-react";

const DoctorResetPassword = ({ onBack }) => {
  const [step, setStep] = useState("EMAIL");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [doctorId, setDoctorId] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ================= SEND OTP =================
  const sendOTP = async () => {
    if (!email.endsWith("@gmail.com")) {
      return alert("Enter a valid registered email");
    }

    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/doctor/reset-password/send-otp",
        { email }
      );

      setDoctorId(res.data.doctorId);
      setStep("OTP");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // ================= VERIFY OTP =================
  const verifyOTP = async () => {
    if (otp.length !== 6) return alert("OTP must be 6 digits");

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/auth/doctor/reset-password/verify-otp",
        { doctorId, otp }
      );

      setStep("PASSWORD");
    } catch (err) {
      alert(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  // ================= SET NEW PASSWORD =================
  const setPassword = async () => {
    if (newPassword.length < 8) {
      return alert("Password must be at least 8 characters");
    }

    if (newPassword !== confirmPassword) {
      return alert("Passwords do not match");
    }

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/auth/doctor/reset-password/set-new",
        { doctorId, newPassword }
      );

      alert("Password reset successful. Please login.");
      onBack(); // return to login
    } catch (err) {
      alert(err.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 mb-6 hover:text-gray-900"
      >
        <ArrowLeft size={18} /> Back to Login
      </button>

      <AnimatePresence mode="wait">
        {/* ================= EMAIL STEP ================= */}
        {step === "EMAIL" && (
          <motion.div
            key="email"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold">Reset Password</h2>
            <p className="text-gray-600">
              Enter your registered doctor email
            </p>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                placeholder="doctor@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <button
              onClick={sendOTP}
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </motion.div>
        )}

        {/* ================= OTP STEP ================= */}
        {step === "OTP" && (
          <motion.div
            key="otp"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold">Verify OTP</h2>

            <input
              type="text"
              maxLength={6}
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full p-4 border rounded-lg text-center text-3xl tracking-widest"
            />

            <button
              onClick={verifyOTP}
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </motion.div>
        )}

        {/* ================= NEW PASSWORD STEP ================= */}
        {step === "PASSWORD" && (
          <motion.div
            key="password"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold">Set New Password</h2>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border rounded-lg"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border rounded-lg"
              />
            </div>

            <button
              onClick={setPassword}
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold"
            >
              {loading ? "Saving..." : "Reset Password"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DoctorResetPassword;
