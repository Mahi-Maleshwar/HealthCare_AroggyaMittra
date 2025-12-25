const DoctorProfile = require("../models/DoctorProfile.model");

// GET doctor profile
exports.getDoctorProfile = async (req, res) => {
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
};

// UPDATE doctor profile by section
exports.updateDoctorProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { section } = req.params;

    const profile = await DoctorProfile.findOne({ userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const data = req.body;

    switch (section) {
      case "basic":
        if (data.fullName) profile.fullName = data.fullName;
        if (data.gender) profile.gender = data.gender;
        if (data.languages)
          profile.languages = data.languages.split(",").map(l => l.trim());

        if (req.files?.profilePhoto?.[0]) {
          profile.profilePhoto = req.files.profilePhoto[0].path;
        }
        break;

      case "professional":
        if (data.specialization) profile.specialization = data.specialization;
        if (data.subSpecializations)
          profile.subSpecializations = data.subSpecializations
            .split(",")
            .map(l => l.trim());
        if (data.experienceYears) profile.experienceYears = data.experienceYears;
        if (data.qualifications)
          profile.qualifications = data.qualifications
            .split(",")
            .map(l => l.trim());
        if (data.medicalCouncilRegNo)
          profile.medicalCouncilRegNo = data.medicalCouncilRegNo;
        break;

      case "clinic":
        if (data.clinicName) profile.hospitalName = data.clinicName;
        if (data.clinicAddress) profile.clinicAddress = data.clinicAddress;
        if (data.city) profile.city = data.city;
        if (data.state) profile.state = data.state;
        if (data.pincode) profile.pincode = data.pincode;
        if (data.consultationModes)
          profile.consultationModes = data.consultationModes
            .split(",")
            .map(l => l.trim());
        if (data.consultationFee)
          profile.consultationFee = data.consultationFee;
        break;

      case "availability":
        if (data.availableDays)
          profile.availableDays = data.availableDays
            .split(",")
            .map(d => d.trim());
        if (data.timeSlots)
          profile.timeSlots = data.timeSlots
            .split(",")
            .map(t => t.trim());
        if (data.emergencyAvailable !== undefined)
          profile.emergencyAvailable =
            data.emergencyAvailable === "true" ||
            data.emergencyAvailable === true;
        break;

      case "verification":
        if (data.licenseNumber) profile.licenseNumber = data.licenseNumber;
        if (data.aadhaar) profile.aadhaar = data.aadhaar;
        if (req.files?.licenseDocument?.[0]) {
          profile.licenseDocument = req.files.licenseDocument[0].path;
        }
        break;

      default:
        return res.status(400).json({ message: "Invalid section" });
    }

   await profile.save({ validateBeforeSave: false });

    res.json({
      message: `${section} updated successfully`,
      doctorProfile: profile,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};
