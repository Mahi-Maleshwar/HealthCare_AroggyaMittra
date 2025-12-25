const User = require("../models/userModel");
const DoctorProfile = require("../models/DoctorProfile.model");
const Admin = require("../models/Admin.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { generateOTP } = require("../utils/otpGenerator");
const { sendOTPEmail, sendDoctorApprovalEmail } = require("../utils/emailService");
const { validateEmail, validatePhone, validateLicense, validateAadhaar, validatePassword, validateOTP } = require("../utils/validators");
const { generateDisId } = require("../utils/disIdGenerator");
const { uploadToImageKit } = require("../utils/imagekitService");

// ================= USER =================

// User Registration - Step 1: Register and send OTP
const registerUser = async (req, res) => {
  try {
    const { fullName, phone, email, location } = req.body || {};

    // Validation
    if (!fullName || !phone || !email || !location) {
      return res.status(400).json({ 
        message: "All fields are required",
        received: req.body 
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Email must end with @gmail.com" });
    }

    if (!validatePhone(phone)) {
      return res.status(400).json({ message: "Phone number must be exactly 10 digits" });
    }

    // Check if user already exists
    const exists = await User.findOne({ $or: [{ phone }, { email }] });
    if (exists) {
      return res.status(400).json({ message: "User with this phone or email already exists" });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = await User.create({
      fullName,
      phone,
      email,
      location,
      role: "user",
      otp,
      otpExpires,
      isEmailVerified: false,
    });

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp, "verification");
    if (!emailSent) {
      // For development: log OTP to console if email fails
      console.log("⚠️  Email not configured. OTP for user registration:", otp);
      console.log("   User email:", email);
      // Still allow registration to proceed
    }

    res.status(201).json({
      message: emailSent ? "OTP sent to your email" : "OTP generated (check console - email not configured)",
      userId: user._id,
      ...(process.env.NODE_ENV === "development" && !emailSent ? { otp } : {}), // Include OTP in dev mode
    });
  } catch (error) {
    console.error("User registration error:", error);
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

// User Registration - Step 2: Verify OTP
const verifyUserOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!validateOTP(otp)) {
      return res.status(400).json({ message: "OTP must be 6 digits" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > user.otpExpires) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Verify user
    user.isEmailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: "Email verified successfully. Please login." });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({ message: "Verification failed", error: error.message });
  }
};

// User Login - Step 1: Send OTP
const sendUserLoginOTP = async (req, res) => {
  try {
    const { email, phone } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ message: "Email or phone number is required" });
    }

    let user;
    if (email) {
      if (!validateEmail(email)) {
        return res.status(400).json({ message: "Email must end with @gmail.com" });
      }
      user = await User.findOne({ email, role: "user" });
    } else {
      if (!validatePhone(phone)) {
        return res.status(400).json({ message: "Phone number must be exactly 10 digits" });
      }
      user = await User.findOne({ phone, role: "user" });
    }

    if (!user) {
      return res.status(404).json({ message: "User not found. Please register first." });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    // Send OTP email
    const emailSent = await sendOTPEmail(user.email, otp, "login");
    if (!emailSent) {
      // For development: log OTP to console if email fails
      console.log("⚠️  Email not configured. OTP for user login:", otp);
      console.log("   User email:", user.email);
    }

    res.json({
      message: emailSent ? "OTP sent to your email" : "OTP generated (check console - email not configured)",
      userId: user._id,
      ...(process.env.NODE_ENV === "development" && !emailSent ? { otp } : {}), // Include OTP in dev mode
    });
  } catch (error) {
    console.error("Send login OTP error:", error);
    res.status(500).json({ message: "Failed to send OTP", error: error.message });
  }
};

// User Login - Step 2: Verify OTP and Login
const loginUser = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!validateOTP(otp)) {
      return res.status(400).json({ message: "OTP must be 6 digits" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > user.otpExpires) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Clear OTP
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("User login error:", error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const { gender, dob, bloodGroup, location, emergencyContact } = req.body;

    // ✅ 1. Emergency contact validation (10 digits)
    if (emergencyContact && !/^\d{10}$/.test(emergencyContact)) {
      return res.status(400).json({
        message: "Emergency contact must be exactly 10 digits",
      });
    }

    // ✅ 2. Optional: Validate DOB format (YYYY-MM-DD)
    if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      return res.status(400).json({ message: "Invalid date of birth format" });
    }

    // ✅ 3. Optional: Blood group validation
    const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    if (bloodGroup && !validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({ message: "Invalid blood group" });
    }

    // Prepare updates (only non-empty fields)
    const updates = {};
    if (gender) updates.gender = gender;
    if (dob) updates.dob = dob;
    if (bloodGroup) updates.bloodGroup = bloodGroup;
    if (location) updates.location = location;
    if (emergencyContact) updates.emergencyContact = emergencyContact;

    // Update user in DB
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });

    res.json({
      message: "Profile updated successfully",
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Profile update failed" });
  }
};

const updateUserMedical = async (req, res) => {
  try {
    const { height, weight, allergies, existingConditions, currentMedications, smoking, alcohol } = req.body;

    // Get existing user
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Merge with existing medical info
    user.medical = {
      ...user.medical.toObject(), // existing fields
      height: height ? Number(height) : user.medical.height,
      weight: weight ? Number(weight) : user.medical.weight,
      allergies: allergies ? allergies.split(",").map(a => a.trim()) : user.medical.allergies,
      existingConditions: existingConditions ? existingConditions.split(",").map(a => a.trim()) : user.medical.existingConditions,
      currentMedications: currentMedications ? currentMedications.split(",").map(a => a.trim()) : user.medical.currentMedications,
      smoking: smoking || user.medical.smoking || "No",
      alcohol: alcohol || user.medical.alcohol || "No",
    };

    await user.save();

    res.json({ message: "Medical info updated successfully", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update medical info" });
  }
};

const uploadMedicalReports = async (req, res) => {
  try {
    // ✅ Multer gives an array
    const files = req.files;

    if (!files || !files.length) {
      return res.status(400).json({ message: "No files uploaded" });
    }c

    // ✅ Normalize descriptions
    let descriptions = req.body.descriptions || [];
    if (!Array.isArray(descriptions)) {
      descriptions = [descriptions];
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const userIdentifier = user.email || user.phone;
    const uploadedReports = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const description = descriptions[i] || "Medical Report";

      const fileUrl = await uploadToImageKit(file, {
        folder: `medical-reports/${userIdentifier}`,
        fileName: file.originalname,
      });

      uploadedReports.push({
        description,
        fileUrl,
      });
    }

    // ✅ Save to MongoDB
    user.medicalReports.push(...uploadedReports);
    await user.save();

    res.json({
      message: "Medical reports uploaded successfully",
      medicalReports: user.medicalReports,
    });
  } catch (err) {
    console.error("Upload medical reports error:", err);
    res.status(500).json({
      message: "Failed to upload medical reports",
      error: err.message,
    });
  }
};





// ================= DOCTOR =================

// Doctor Registration - Step 1: Register and send OTP
const registerDoctor = async (req, res) => {
  try {
    const { fullName, phone, email, hospitalName, licenseNumber, aadhaar } = req.body;

    // Validation
    if (!fullName || !phone || !email || !hospitalName || !licenseNumber || !aadhaar) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Email must end with @gmail.com" });
    }

    if (!validatePhone(phone)) {
      return res.status(400).json({ message: "Phone number must be exactly 10 digits" });
    }

    if (!validateLicense(licenseNumber)) {
      return res.status(400).json({ message: "License number must be exactly 12 digits" });
    }

    if (!validateAadhaar(aadhaar)) {
      return res.status(400).json({ message: "Aadhaar number must be exactly 12 digits" });
    }

    // Check if doctor already exists
    const exists = await User.findOne({ $or: [{ phone }, { email }] });
    if (exists) {
      return res.status(400).json({ message: "Doctor with this phone or email already exists" });
    }

    // Handle file uploads to ImageKit
    let hospitalIdUrl = null;
    let bonafideUrl = null;

    if (req.files) {
      try {
        if (req.files.hospitalId && req.files.hospitalId[0]) {
          console.log("Uploading Hospital ID to ImageKit...");
          hospitalIdUrl = await uploadToImageKit(req.files.hospitalId[0]);
          console.log("Hospital ID URL:", hospitalIdUrl);
        } else {
          console.log("No Hospital ID file found");
        }
        
        if (req.files.bonafide && req.files.bonafide[0]) {
          console.log("Uploading Bonafide to ImageKit...");
          bonafideUrl = await uploadToImageKit(req.files.bonafide[0]);
          console.log("Bonafide URL:", bonafideUrl);
        } else {
          console.log("No Bonafide file found");
        }
      } catch (uploadError) {
        console.error("ImageKit upload error:", uploadError);
        return res.status(500).json({ 
          message: "Failed to upload documents to ImageKit",
          error: uploadError.message 
        });
      }
    } else {
      console.log("No files in request");
    }

    if (!hospitalIdUrl || !bonafideUrl) {
      return res.status(400).json({ 
        message: "Hospital ID and Bonafide certificate are required",
        hospitalIdUrl,
        bonafideUrl
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = await User.create({
      fullName,
      phone,
      email,
      role: "doctor",
      otp,
      otpExpires,
      isEmailVerified: false,
    });

    // Create doctor profile
    await DoctorProfile.create({
      userId: user._id,
      hospitalName,
      licenseNumber,
      aadhaar,
      email,
      hospitalIdUrl,
      bonafideUrl,
      status: "pending",
    });

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp, "verification");
    if (!emailSent) {
      // For development: log OTP to console if email fails
      console.log("⚠️  Email not configured. OTP for doctor registration:", otp);
      console.log("   Doctor email:", email);
    }

    res.status(201).json({
      message: emailSent ? "OTP sent to your email. Please verify to complete registration." : "OTP generated (check console - email not configured)",
      userId: user._id,
      ...(process.env.NODE_ENV === "development" && !emailSent ? { otp } : {}), // Include OTP in dev mode
    });
  } catch (error) {
    console.error("Doctor registration error:", error);
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

const sendDoctorResetOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !validateEmail(email)) {
      return res.status(400).json({ message: "Valid email required" });
    }

    const user = await User.findOne({ email, role: "doctor" });
    if (!user) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const doctor = await DoctorProfile.findOne({ userId: user._id });
    if (!doctor || doctor.status !== "approved") {
      return res.status(403).json({ message: "Doctor not approved" });
    }

    const otp = generateOTP();
    doctor.otp = otp;
    doctor.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await doctor.save();

    await sendOTPEmail(email, otp, "password-reset");

    res.json({
      message: "OTP sent to registered email",
      doctorId: doctor._id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

const verifyDoctorResetOTP = async (req, res) => {
  try {
    const { doctorId, otp } = req.body;

    if (!validateOTP(otp)) {
      return res.status(400).json({ message: "OTP must be 6 digits" });
    }

    const doctor = await DoctorProfile.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctor.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > doctor.otpExpires) {
      return res.status(400).json({ message: "OTP expired" });
    }

    res.json({ message: "OTP verified. You can reset password." });
  } catch (err) {
    res.status(500).json({ message: "OTP verification failed" });
  }
};

const setDoctorNewPassword = async (req, res) => {
  try {
    const { doctorId, newPassword } = req.body;

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        message: "Password must be strong (min 8 chars, 1 uppercase, 1 number)",
      });
    }

    const doctor = await DoctorProfile.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    doctor.password = hashedPassword;
    doctor.otp = undefined;
    doctor.otpExpires = undefined;
    await doctor.save();

    res.json({ message: "Password reset successful. Please login." });
  } catch (err) {
    res.status(500).json({ message: "Password reset failed" });
  }
};


// Doctor Registration - Step 2: Verify OTP
const verifyDoctorOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!validateOTP(otp)) {
      return res.status(400).json({ message: "OTP must be 6 digits" });
    }

    const user = await User.findById(userId);
    if (!user || user.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > user.otpExpires) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Verify user
    user.isEmailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({
      message: "Email verified. Your registration is pending admin approval.",
      status: "pending",
    });
  } catch (error) {
    console.error("Doctor OTP verification error:", error);
    res.status(500).json({ message: "Verification failed", error: error.message });
  }
};

// Doctor Login - Step 1: Send OTP
const sendDoctorLoginOTP = async (req, res) => {
  try {
    const { disId, password } = req.body;

    if (!disId || !password) {
      return res.status(400).json({ message: "DIS ID and password are required" });
    }

    const doctor = await DoctorProfile.findOne({ disId }).populate("userId");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctor.status !== "approved") {
      return res.status(403).json({ message: "Doctor registration not approved yet" });
    }

    if (!doctor.password) {
      return res.status(403).json({ message: "Password not set. Please set your password first." });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, doctor.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    doctor.otp = otp;
    doctor.otpExpires = otpExpires;
    await doctor.save();

    // Send OTP email
    const emailSent = await sendOTPEmail(doctor.userId.email, otp, "login");
    if (!emailSent) {
      // For development: log OTP to console if email fails
      console.log("⚠️  Email not configured. OTP for doctor login:", otp);
      console.log("   Doctor email:", doctor.userId.email);
    }

    res.json({
      message: emailSent ? "OTP sent to your email" : "OTP generated (check console - email not configured)",
      doctorId: doctor._id,
      ...(process.env.NODE_ENV === "development" && !emailSent ? { otp } : {}), // Include OTP in dev mode
    });
  } catch (error) {
    console.error("Send doctor login OTP error:", error);
    res.status(500).json({ message: "Failed to send OTP", error: error.message });
  }
};

// Doctor Login - Step 2: Verify OTP and Login
const loginDoctor = async (req, res) => {
  try {
    const { doctorId, otp } = req.body;

    if (!validateOTP(otp)) {
      return res.status(400).json({ message: "OTP must be 6 digits" });
    }

    const doctor = await DoctorProfile.findById(doctorId).populate("userId");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctor.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > doctor.otpExpires) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Clear OTP
    doctor.otp = undefined;
    doctor.otpExpires = undefined;
    await doctor.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: doctor.userId._id, role: "doctor", doctorId: doctor._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      doctor: {
        id: doctor._id,
        disId: doctor.disId,
        fullName: doctor.userId.fullName,
        email: doctor.userId.email,
        hospitalName: doctor.hospitalName,
      },
    });
  } catch (error) {
    console.error("Doctor login error:", error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// Doctor Password Setting via verification link
const setDoctorPassword = async (req, res) => {
  try {
    const { token } = req.query;
    const { password } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Verification token is required" });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters with at least one special character",
      });
    }

    const doctor = await DoctorProfile.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: new Date() },
    });

    if (!doctor) {
      return res.status(400).json({ message: "Invalid or expired verification token" });
    }

    // Hash and set password
    const hashedPassword = await bcrypt.hash(password, 10);
    doctor.password = hashedPassword;
    doctor.verificationToken = undefined;
    doctor.verificationTokenExpires = undefined;
    await doctor.save();

    res.json({ message: "Password set successfully. Please login." });
  } catch (error) {
    console.error("Set doctor password error:", error);
    res.status(500).json({ message: "Failed to set password", error: error.message });
  }
};

// ================= ADMIN =================

// Initialize admin (run once to create admin)
const initializeAdmin = async () => {
  try {
    const adminEmail = "sharpmahi55@gmail.com";
    const adminPassword = "MKLOVE27";

    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (!existingAdmin) {
      // Hash password manually before creating admin
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      // Use insertOne() to bypass mongoose hooks
      await Admin.collection.insertOne({
        email: adminEmail,
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log("Admin initialized successfully");
    }
  } catch (error) {
    console.error("Admin initialization error:", error);
  }
};

// Admin Login - Step 1: Verify credentials and send OTP
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Email must end with @gmail.com" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    admin.otp = otp;
    admin.otpExpires = otpExpires;
    await admin.save();

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp, "login");
    if (!emailSent) {
      // For development: log OTP to console if email fails
      console.log("⚠️  Email not configured. OTP for admin login:", otp);
      console.log("   Admin email:", email);
    }

    res.json({
      message: emailSent ? "OTP sent to your email" : "OTP generated (check console - email not configured)",
      adminId: admin._id,
      ...(process.env.NODE_ENV === "development" && !emailSent ? { otp } : {}), // Include OTP in dev mode
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// Admin Login - Step 2: Verify OTP and Login
const verifyAdminOTP = async (req, res) => {
  try {
    const { adminId, otp } = req.body;

    if (!validateOTP(otp)) {
      return res.status(400).json({ message: "OTP must be 6 digits" });
    }

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    if (admin.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > admin.otpExpires) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    // Clear OTP
    admin.otp = undefined;
    admin.otpExpires = undefined;
    await admin.save();

    // Generate JWT token
    const token = jwt.sign(
      { adminId: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error("Admin OTP verification error:", error);
    res.status(500).json({ message: "Verification failed", error: error.message });
  }
};

// Get pending doctors
const getPendingDoctors = async (req, res) => {
  try {
    const doctors = await DoctorProfile.find({ status: "pending" }).populate("userId");
    res.json(doctors);
  } catch (error) {
    console.error("Get pending doctors error:", error);
    res.status(500).json({ message: "Failed to fetch pending doctors", error: error.message });
  }
};

// Get single doctor details
const getDoctorDetails = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await DoctorProfile.findById(doctorId).populate("userId");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json(doctor);
  } catch (error) {
    console.error("Get doctor details error:", error);
    res.status(500).json({ message: "Failed to fetch doctor details", error: error.message });
  }
};



// Approve doctor
const approveDoctor = async (req, res) => {
  try {
    const { doctorId } = req.body;

    const doctor = await DoctorProfile.findById(doctorId).populate("userId");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctor.status !== "pending") {
      return res.status(400).json({ message: "Doctor is not pending approval" });
    }

    // Generate unique DIS ID
    const disId = await generateDisId();

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Update doctor
    doctor.status = "approved";
    doctor.disId = disId;
    doctor.verificationToken = verificationToken;
    doctor.verificationTokenExpires = verificationTokenExpires;
    await doctor.save();

    // Send approval email with password set link
    const verificationLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/doctor/set-password?token=${verificationToken}`;
    const emailSent = await sendDoctorApprovalEmail(doctor.userId.email, disId, verificationLink);

    if (!emailSent) {
      // For development: log details to console if email fails
      console.log("⚠️  Email not configured. Doctor approval details:");
      console.log("   Doctor email:", doctor.userId.email);
      console.log("   DIS ID:", disId);
      console.log("   Verification Link:", verificationLink);
    }

    res.json({
      message: emailSent 
        ? "Doctor approved successfully. Email sent with DIS ID and password set link."
        : "Doctor approved successfully. Email not configured - check console for details.",
      disId,
      ...(process.env.NODE_ENV === "development" && !emailSent ? { verificationLink } : {}), // Include link in dev mode
    });
  } catch (error) {
    console.error("Approve doctor error:", error);
    res.status(500).json({ message: "Failed to approve doctor", error: error.message });
  }
};

// Initialize admin on module load
initializeAdmin();

module.exports = {
  // User
  registerUser,
  verifyUserOTP,
  sendUserLoginOTP,
  loginUser,
  updateUserProfile,
  updateUserMedical,
  uploadMedicalReports,
  // Doctor
  registerDoctor,
  verifyDoctorOTP,
  sendDoctorLoginOTP,
  loginDoctor,
  setDoctorPassword,
  setDoctorNewPassword,
  verifyDoctorResetOTP,
  sendDoctorResetOTP,

  // Admin
  adminLogin,
  verifyAdminOTP,
  getPendingDoctors,
  getDoctorDetails,
  approveDoctor,
};
