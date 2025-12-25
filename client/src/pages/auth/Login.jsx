import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Phone, User } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [role, setRole] = useState("user");
  const [step, setStep] = useState("CREDENTIALS");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [disId, setDisId] = useState("");
  const [password, setPassword] = useState("");
  const [userId, setUserId] = useState(null);
  const [doctorId, setDoctorId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isValidPhone = (phone) => /^\d{10}$/.test(phone);
  const isValidEmail = (email) => email && email.endsWith("@gmail.com");

  const handleSendUserOTP = async () => {
    if (!phone && !email) {
      alert("Please enter phone number or email");
      return;
    }
    if (phone && !isValidPhone(phone)) {
      alert("Enter valid 10-digit phone number");
      return;
    }
    if (email && !isValidEmail(email)) {
      alert("Email must end with @gmail.com");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/send-user-login-otp",
        {
          phone: phone || undefined,
          email: email || undefined,
        }
      );
      setUserId(response.data.userId);
      setStep("OTP");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyUserOTP = async () => {
    if (!/^\d{6}$/.test(otp)) {
      alert("OTP must be 6 digits");
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login-user",
        {
          userId,
          otp,
        }
      );

      login({ token: response.data.token, user: null, role: "user" });

      // 2️⃣ fetch full user data
      const fullUser = await axios.get(
        `http://localhost:5000/api/auth/profile`,
        { headers: { Authorization: `Bearer ${response.data.token}` } }
      );

      // 3️⃣ update AuthContext with full user
      login((prev) => ({
        ...prev,
        user: fullUser.data.user,
      }));

      // 4️⃣ navigate
      navigate("/user/dashboard");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSendDoctorOTP = async () => {
    if (!disId || !password) {
      alert("Enter DIS ID and password");
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/send-doctor-login-otp",
        {
          disId,
          password,
        }
      );
      setDoctorId(response.data.doctorId);
      setStep("OTP");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

 const handleVerifyDoctorOTP = async () => {
  if (!/^\d{6}$/.test(otp)) return alert("OTP must be 6 digits");
  setLoading(true);

  try {
    console.log("Verifying Doctor OTP...", { doctorId, otp });

    // 1️⃣ Verify OTP and get token
    const response = await axios.post(
      "http://localhost:5000/api/auth/login-doctor",
      { doctorId, otp }
    );
    console.log("OTP verification response:", response.data);

    const token = response.data.token;
    if (!token) {
      console.error("No token returned from OTP verification");
      alert("OTP verification failed: no token received");
      setLoading(false);
      return;
    }

    // 2️⃣ Set auth with token only first
    login({ token, user: null, role: "doctor" });
    console.log("Auth token set:", token);

    // 3️⃣ Fetch full doctor profile after OTP verification
    const fullDoctor = await axios.get(
      "http://localhost:5000/api/auth/profile",
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log("Full doctor profile fetched:", fullDoctor.data);

    // 4️⃣ Update auth with full doctor
    login(prev => ({ ...prev, user: fullDoctor.data.user }));
    console.log("Auth updated with doctor:", fullDoctor.data.user);

    // 5️⃣ Navigate after full auth is ready
    navigate("/doctor/dashboard");
    console.log("Navigation to doctor dashboard triggered");

  } catch (err) {
    console.error("OTP verification error:", err.response?.data || err);
    alert(err.response?.data?.message || "OTP verification failed");
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8">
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
              <span className="text-2xl font-bold text-green-600">
                ArogyaMittra
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mt-4">
              Log in to your Account
            </h1>
            <p className="text-gray-600 mt-2">
              Welcome back! Select method to login:
            </p>
          </motion.div>

          {/* Role Selector */}
          <AnimatePresence mode="wait">
            {step === "CREDENTIALS" && (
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
            {role === "user" && step === "CREDENTIALS" && (
              <motion.div
                key="user-credentials"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    placeholder="Phone Number (10 digits)"
                    maxLength={10}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, ""))
                    }
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-gray-300"></div>
                  <span className="text-sm text-gray-500">
                    or continue with email
                  </span>
                  <div className="flex-1 h-px bg-gray-300"></div>
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    placeholder="Email (@gmail.com)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <motion.button
                  onClick={handleSendUserOTP}
                  disabled={loading || (!phone && !email)}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Sending OTP..." : "Send OTP"}
                </motion.button>
              </motion.div>
            )}

            {role === "user" && step === "OTP" && (
              <motion.div
                key="user-otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <p className="text-gray-600 text-center mb-4">
                  OTP has been sent to your email. Please check and enter it
                  below.
                </p>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full p-4 border border-gray-300 rounded-lg text-center text-3xl tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <motion.button
                  onClick={handleVerifyUserOTP}
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Verifying..." : "Verify & Login"}
                </motion.button>
                <button
                  onClick={() => {
                    setStep("CREDENTIALS");
                    setOtp("");
                  }}
                  className="w-full py-2 text-gray-600 hover:text-gray-900"
                >
                  ← Back
                </button>
              </motion.div>
            )}

            {role === "doctor" && step === "CREDENTIALS" && (
              <motion.div
                key="doctor-credentials"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="DIS ID"
                    value={disId}
                    onChange={(e) => setDisId(e.target.value.toUpperCase())}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <motion.button
                  onClick={handleSendDoctorOTP}
                  disabled={loading || !disId || !password}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Sending OTP..." : "Send OTP"}
                </motion.button>
              </motion.div>
            )}

            {role === "doctor" && step === "OTP" && (
              <motion.div
                key="doctor-otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <p className="text-gray-600 text-center mb-4">
                  OTP has been sent to your registered email. Please check and
                  enter it below.
                </p>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full p-4 border border-gray-300 rounded-lg text-center text-3xl tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <motion.button
                  onClick={handleVerifyDoctorOTP}
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? "Verifying..." : "Verify & Login"}
                </motion.button>
                <button
                  onClick={() => {
                    setStep("CREDENTIALS");
                    setOtp("");
                  }}
                  className="w-full py-2 text-gray-600 hover:text-gray-900"
                >
                  ← Back
                </button>
              </motion.div>
            )}

            {role === "doctor" && step === "RESET" && (
  <motion.div
    key="doctor-reset"
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="space-y-4"
  >
    <h2 className="text-xl font-bold text-center">
      Reset Doctor Password
    </h2>

    <div className="relative">
      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
      <input
        type="text"
        placeholder="DIS ID"
        value={disId}
        onChange={(e) => setDisId(e.target.value.toUpperCase())}
        className="w-full pl-12 pr-4 py-3 border rounded-lg"
      />
    </div>

    <motion.button
      className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold"
      onClick={() => {
        // call API → send reset OTP
        setStep("OTP"); // or "RESET_OTP" if you want cleaner separation
      }}
    >
      Send Reset OTP
    </motion.button>

    <button
      onClick={() => setStep("CREDENTIALS")}
      className="w-full py-2 text-gray-600 hover:text-gray-900"
    >
      ← Back to Login
    </button>
  </motion.div>
)}

          </AnimatePresence>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/auth/register")}
                className="text-green-600 font-semibold hover:text-green-700"
              >
                Create an account
              </button>
            </p>
            <button
              className="text-sm text-green-600 text-right hover:underline"
              onClick={() => setStep("RESET")}
            >
              Forgot password?
            </button>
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
          {/* Healthcare Icons Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <div className="relative w-80 h-80 mx-auto">
              {/* Central Dashboard Window */}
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
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-2 bg-white/5 rounded-lg"
                    >
                      <div className="w-8 h-8 bg-green-400 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-2 bg-white/20 rounded w-3/4 mb-1"></div>
                        <div className="h-2 bg-white/10 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Connected Healthcare Services */}
              {[
                { icon: "🏥", top: "-10%", left: "50%", delay: 0.3 },
                { icon: "💊", top: "50%", left: "-10%", delay: 0.4 },
                { icon: "📱", top: "90%", left: "50%", delay: 0.5 },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  className="absolute text-4xl"
                  style={{
                    top: item.top,
                    left: item.left,
                    transform: "translateX(-50%)",
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: item.delay,
                    type: "spring",
                    stiffness: 200,
                  }}
                >
                  <div className="w-16 h-16 bg-green-400/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-green-400/30">
                    {item.icon}
                  </div>
                  <motion.div
                    className="absolute inset-0 border-2 border-green-400/30 rounded-full"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: item.delay,
                    }}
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
              Connect with Healthcare Services.
            </h2>
            <p className="text-gray-300 text-lg">
              Everything you need in an easily accessible healthcare platform.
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

export default Login;
