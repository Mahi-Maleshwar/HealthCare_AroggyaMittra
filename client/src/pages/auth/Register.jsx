import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Phone, MapPin, Building, FileText, Upload } from "lucide-react";

const Register = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("user");
  const [step, setStep] = useState("FORM");
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    location: "",
    hospitalName: "",
    licenseNumber: "",
    aadhaar: "",
    bonafide: null,
    hospitalId: null,
  });
  const [loading, setLoading] = useState(false);

  // Auto-detect location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`
            );
            const data = await response.json();
            if (data.city || data.locality) {
              setFormData((prev) => ({
                ...prev,
                location: data.city || data.locality || data.principalSubdivision || "",
              }));
            }
          } catch (error) {
            console.error("Location detection error:", error);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
        }
      );
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (["phone", "aadhaar", "licenseNumber"].includes(name) && value && !/^\d*$/.test(value)) {
      return;
    }
    setFormData({ ...formData, [name]: files ? files[0] : value });
  };

  const validateForm = () => {
    const { fullName, phone, email, location } = formData;
    if (!fullName || !phone || !email) {
      alert("Please fill all required fields");
      return false;
    }
    if (!/^\d{10}$/.test(phone)) {
      alert("Phone number must be exactly 10 digits");
      return false;
    }
    if (!email.endsWith("@gmail.com")) {
      alert("Email must end with @gmail.com");
      return false;
    }
    if (role === "user") {
      if (!location) {
        alert("Location is required. Please enter your location.");
        return false;
      }
    }
    if (role === "doctor") {
      const { hospitalName, licenseNumber, aadhaar, bonafide, hospitalId } = formData;
      if (!hospitalName || !licenseNumber || !aadhaar || !bonafide || !hospitalId) {
        alert("All doctor details are mandatory");
        return false;
      }
      if (!/^\d{12}$/.test(licenseNumber)) {
        alert("License number must be exactly 12 digits");
        return false;
      }
      if (!/^\d{12}$/.test(aadhaar)) {
        alert("Aadhaar number must be exactly 12 digits");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      const data = new FormData();
      if (role === "user") {
        data.append("fullName", formData.fullName);
        data.append("phone", formData.phone);
        data.append("email", formData.email);
        data.append("location", formData.location);
        const response = await axios.post("http://localhost:5000/api/auth/register-user", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setUserId(response.data.userId);
        setStep("OTP");
      } else if (role === "doctor") {
        data.append("fullName", formData.fullName);
        data.append("phone", formData.phone);
        data.append("email", formData.email);
        data.append("hospitalName", formData.hospitalName);
        data.append("licenseNumber", formData.licenseNumber);
        data.append("aadhaar", formData.aadhaar);
        data.append("bonafide", formData.bonafide);
        data.append("hospitalId", formData.hospitalId);
        const response = await axios.post("http://localhost:5000/api/auth/register-doctor", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setUserId(response.data.userId);
        setStep("OTP");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      alert("OTP must be 6 digits");
      return;
    }
    setLoading(true);
    try {
      if (role === "user") {
        await axios.post("http://localhost:5000/api/auth/verify-user-otp", {
          userId,
          otp,
        });
        alert("Registration successful! Please login.");
        navigate("/auth/login");
      } else if (role === "doctor") {
        await axios.post("http://localhost:5000/api/auth/verify-doctor-otp", {
          userId,
          otp,
        });
        setStep("PENDING");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Registration Form */}
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-green-600 rounded flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-full"></div>
              </div>
              <span className="text-2xl font-bold text-green-600">ArogyaMittra</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mt-4">Create your Account</h1>
            <p className="text-gray-600 mt-2">Join us! Select your role to get started:</p>
          </motion.div>

          {/* Role Selector */}
          <AnimatePresence mode="wait">
            {step === "FORM" && (
              <motion.div
                key="role-selector"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mb-6"
              >
                <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                  {["user", "doctor"].map((r) => (
                    <motion.button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`flex-1 py-2.5 rounded-md font-medium transition-all ${
                        role === r
                          ? "bg-white text-green-600 shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Forms */}
          <AnimatePresence mode="wait">
            {step === "FORM" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    name="fullName"
                    placeholder="Full Name *"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    onChange={handleChange}
                    value={formData.fullName}
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    name="phone"
                    placeholder="Phone Number (10 digits) *"
                    maxLength={10}
                    inputMode="numeric"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    onChange={handleChange}
                    value={formData.phone}
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    name="email"
                    type="email"
                    placeholder="Email (@gmail.com) *"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    onChange={handleChange}
                    value={formData.email}
                  />
                </div>
                {role === "user" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="relative"
                  >
                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      name="location"
                      placeholder="Location *"
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      onChange={handleChange}
                      value={formData.location}
                    />
                  </motion.div>
                )}
                {role === "doctor" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                  >
                    <div className="relative">
                      <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        name="hospitalName"
                        placeholder="Hospital Name *"
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        onChange={handleChange}
                        value={formData.hospitalName}
                      />
                    </div>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        name="licenseNumber"
                        placeholder="License Number (12 digits) *"
                        maxLength={12}
                        inputMode="numeric"
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        onChange={handleChange}
                        value={formData.licenseNumber}
                      />
                    </div>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        name="aadhaar"
                        placeholder="Aadhaar Number (12 digits) *"
                        maxLength={12}
                        inputMode="numeric"
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        onChange={handleChange}
                        value={formData.aadhaar}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Hospital Bonafide Certificate *
                      </label>
                      <div className="relative">
                        <Upload className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="file"
                          name="bonafide"
                          accept="image/*,.pdf"
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Hospital ID Card *
                      </label>
                      <div className="relative">
                        <Upload className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="file"
                          name="hospitalId"
                          accept="image/*,.pdf"
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
                <motion.button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-6"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Registering..." : "Register & Send OTP"}
                </motion.button>
              </motion.div>
            )}

            {step === "OTP" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <p className="text-gray-600 text-center mb-4">
                  OTP has been sent to your email. Please check and enter it below.
                </p>
                <input
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  inputMode="numeric"
                  className="w-full p-4 border border-gray-300 rounded-lg text-center text-3xl tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />
                <motion.button
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </motion.button>
                <button
                  onClick={() => setStep("FORM")}
                  className="w-full py-2 text-gray-600 hover:text-gray-900"
                >
                  ← Back
                </button>
              </motion.div>
            )}

            {step === "PENDING" && (
              <motion.div
                key="pending"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <motion.div
                  className="mb-6"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full mx-auto"></div>
                </motion.div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Waiting for Admin Approval
                </h2>
                <p className="text-gray-600 mb-6">
                  Your registration has been submitted successfully. Please wait for admin approval.
                  You will receive an email with your DIS ID and password setup link once approved.
                </p>
                <motion.button
                  onClick={() => navigate("/auth/login")}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Go to Login
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/auth/login")}
                className="text-green-600 font-semibold hover:text-green-700"
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1f2f4f] items-center justify-center p-12 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-green-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-green-500 rounded-full blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 text-center">
          {/* Healthcare Registration Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <div className="relative w-80 h-80 mx-auto">
              {/* Central Registration Form */}
              <motion.div
                className="absolute inset-0 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6"
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div className="flex gap-2 mb-4">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                </div>
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-8 bg-white/10 rounded"></div>
                  ))}
                </div>
                <div className="mt-4 h-10 bg-green-400/30 rounded"></div>
              </motion.div>

              {/* Connected Healthcare Services */}
              {[
                { icon: "👨‍⚕️", top: "-10%", left: "50%", delay: 0.3 },
                { icon: "🏥", top: "50%", left: "-10%", delay: 0.4 },
                { icon: "📋", top: "90%", left: "50%", delay: 0.5 },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  className="absolute text-4xl"
                  style={{ top: item.top, left: item.left, transform: "translateX(-50%)" }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: item.delay, type: "spring", stiffness: 200 }}
                >
                  <div className="w-16 h-16 bg-green-400/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-green-400/30">
                    {item.icon}
                  </div>
                  <motion.div
                    className="absolute inset-0 border-2 border-green-400/30 rounded-full"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, delay: item.delay }}
                  ></motion.div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-4">
              Join Our Healthcare Community.
            </h2>
            <p className="text-gray-300 text-lg">
              Start your journey towards better healthcare access today.
            </p>
          </motion.div>

          {/* Pagination Dots */}
          <div className="flex gap-2 justify-center mt-8">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <div className="w-2 h-2 bg-white/30 rounded-full"></div>
            <div className="w-2 h-2 bg-white/30 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
