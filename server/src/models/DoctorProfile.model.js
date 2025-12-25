const mongoose = require("mongoose");

const doctorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    fullName: { type: String, required: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    languages: [{ type: String }],

    profilePhoto: { type: String },

    // Professional Info
    specialization: { type: String, required: true },
    subSpecializations: [{ type: String }],
    experienceYears: { type: Number },
    qualifications: [{ type: String }],
    medicalCouncilRegNo: { type: String },

    // Clinic Info
    hospitalName: { type: String, required: true },
    hospitalIdUrl: { type: String },
    bonafideUrl: { type: String },
    clinicAddress: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    consultationModes: [{ type: String }],
    consultationFee: { type: Number },

    // Availability
    availableDays: [{ type: String }],
    timeSlots: [{ type: String }],
    emergencyAvailable: { type: Boolean, default: false },

    // Verification
    licenseNumber: { type: String, required: true },
    licenseDocument: { type: String },
    aadhaar: { type: String, required: true },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    verificationToken: { type: String },
    verificationTokenExpires: { type: Date },

    // New fields for login after approval
    disId: { type: String, unique: true, sparse: true }, // assigned by admin
    password: { type: String }, // hashed password set by doctor
    otp: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DoctorProfile", doctorProfileSchema);
