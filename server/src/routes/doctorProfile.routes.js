const express = require("express");
const router = express.Router();

const DoctorProfile = require("../models/DoctorProfile.model");
const authMiddleware = require("../middlewares/authMiddleware");
const upload = require("../middlewares/upload");

// ================= GET PROFILE =================
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const profile = await DoctorProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }
    res.json({ doctorProfile: profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch doctor profile" });
  }
});

// ================= CREATE PROFILE =================
router.post(
  "/profile",
  authMiddleware,
  upload.fields([
    { name: "bonafide", maxCount: 1 },
    { name: "hospitalId", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { hospitalName, licenseNumber, aadhaar, email } = req.body;

      if (!hospitalName || !licenseNumber || !aadhaar || !email) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const exists = await DoctorProfile.findOne({ userId: req.user._id });
      if (exists) {
        return res.status(400).json({ message: "Profile already exists" });
      }

      const profile = new DoctorProfile({
        userId: req.user._id,
        email,
        hospitalName,
        licenseNumber,
        aadhaar,
        hospitalIdUrl: req.files?.hospitalId?.[0]?.path,
        bonafideUrl: req.files?.bonafide?.[0]?.path,
      });

      await profile.save({ validateBeforeSave: false });

      res.status(201).json({ doctorProfile: profile });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to create doctor profile" });
    }
  }
);

// ================= UPDATE SECTIONS =================
router.put(
  "/profile/:section",
  authMiddleware,
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "licenseDocument", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { section } = req.params;
      const profile = await DoctorProfile.findOne({ userId: req.user._id });
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      const data = req.body;

      switch (section) {
        case "basic":
          profile.fullName = data.fullName || profile.fullName;
          profile.gender = data.gender || profile.gender;
          profile.languages = data.languages
            ? data.languages.split(",").map(l => l.trim())
            : profile.languages;
          if (req.files?.profilePhoto?.[0]?.path) {
            profile.profilePhoto = req.files.profilePhoto[0].path;
          }
          break;

        case "professional":
          profile.specialization = data.specialization || profile.specialization;
          profile.subSpecializations = data.subSpecializations
            ? data.subSpecializations.split(",").map(l => l.trim())
            : profile.subSpecializations;
          profile.experienceYears = data.experienceYears || profile.experienceYears;
          profile.qualifications = data.qualifications
            ? data.qualifications.split(",").map(l => l.trim())
            : profile.qualifications;
          profile.medicalCouncilRegNo =
            data.medicalCouncilRegNo || profile.medicalCouncilRegNo;
          break;

        case "clinic":
          profile.hospitalName = data.clinicName || profile.hospitalName;
          profile.clinicAddress = data.clinicAddress || profile.clinicAddress;
          profile.city = data.city || profile.city;
          profile.state = data.state || profile.state;
          profile.pincode = data.pincode || profile.pincode;
          profile.consultationModes = data.consultationModes
            ? data.consultationModes.split(",").map(l => l.trim())
            : profile.consultationModes;
          profile.consultationFee = data.consultationFee || profile.consultationFee;
          break;

        case "availability":
          profile.availableDays = data.availableDays
            ? data.availableDays.split(",").map(l => l.trim())
            : profile.availableDays;
          profile.timeSlots = data.timeSlots
            ? data.timeSlots.split(",").map(l => l.trim())
            : profile.timeSlots;
          profile.emergencyAvailable =
            data.emergencyAvailable === "true" || data.emergencyAvailable === true;
          break;

        case "verification":
          profile.licenseNumber = data.licenseNumber || profile.licenseNumber;
          profile.aadhaar = data.aadhaarNumber || profile.aadhaar;
          if (req.files?.licenseDocument?.[0]?.path) {
            profile.licenseDocument = req.files.licenseDocument[0].path;
          }
          break;

        default:
          return res.status(400).json({ message: "Invalid section" });
      }

      await profile.save({ validateBeforeSave: false });

      res.json({ doctorProfile: profile, message: `${section} updated successfully` });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to update section" });
    }
  }
);

module.exports = router;
