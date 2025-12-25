// routes/auth.routes.js
const express = require("express");
const router = express.Router();
const User = require("../models/userModel");
const {
  registerUser,
  verifyUserOTP,
  sendUserLoginOTP,
  loginUser,
  updateUserProfile,
  updateUserMedical,
  uploadMedicalReports,
  registerDoctor,
  verifyDoctorOTP,
  sendDoctorLoginOTP,
  loginDoctor,
  setDoctorPassword,
  adminLogin,
  verifyAdminOTP,
  getPendingDoctors,
  getDoctorDetails,
  approveDoctor,
  sendDoctorResetOTP,
  verifyDoctorResetOTP,
  setDoctorNewPassword,
} = require("../controllers/auth.controller");

const upload = require("../middlewares/upload");
const authMiddleware = require("../middlewares/authMiddleware");
const adminAuth = require("../middlewares/adminAuth");
const DoctorProfile = require("../models/DoctorProfile.model");

// ================= USER ROUTES =================
router.post("/register-user", upload.none(), registerUser);
router.post("/verify-user-otp", verifyUserOTP);
router.post("/send-user-login-otp", sendUserLoginOTP);
router.post("/login-user", loginUser);
router.put("/profile", authMiddleware, updateUserProfile);
router.put("/medical", authMiddleware, updateUserMedical);

// GET user profile
router.get("/profile", authMiddleware, async (req, res) => {
  res.json({ user: req.user });
});

// GET existing medical reports
router.get("/medical-reports", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ medicalReports: user.medicalReports || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch medical reports" });
  }
});

// POST upload new medical reports
router.post(
  "/medical-reports",
  authMiddleware,
  upload.array("reports"),
  uploadMedicalReports
);

// ================= DOCTOR ROUTES =================
router.post(
  "/register-doctor",
  upload.fields([
    { name: "bonafide", maxCount: 1 },
    { name: "hospitalId", maxCount: 1 },
  ]),
  registerDoctor
);
router.post("/verify-doctor-otp", verifyDoctorOTP);
router.post("/send-doctor-login-otp", sendDoctorLoginOTP);
router.post("/login-doctor", loginDoctor);
router.post("/doctor/set-password", setDoctorPassword);
// RESET PASSWORD (Doctor)
router.post("/doctor/reset-password/send-otp", sendDoctorResetOTP);
router.post("/doctor/reset-password/verify-otp", verifyDoctorResetOTP);
router.post("/doctor/reset-password/set-new", setDoctorNewPassword);

// ================= DOCTOR PROFILE ROUTES =================

// GET doctor profile
// ================= DOCTOR PROFILE ROUTES =================


// ================= ADMIN ROUTES =================
router.post("/admin/login", adminLogin);
router.post("/admin/verify-otp", verifyAdminOTP);
router.get("/admin/pending-doctors", adminAuth, getPendingDoctors);
router.get("/admin/doctor/:doctorId", adminAuth, getDoctorDetails);
router.post("/admin/approve-doctor", adminAuth, approveDoctor);

// Admin redirect
router.get("/admin", (req, res) => {
  res.redirect(`${process.env.FRONTEND_URL || "http://localhost:5173"}/admin/login`);
});

module.exports = router;
