// models/User.model.js
const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    location: { type: String },

    gender: String,
    dob: Date,
    bloodGroup: String,
    emergencyContact: String,

    medical: {
      height: Number,
      weight: Number,
      allergies: [String],
      existingConditions: [String],
      currentMedications: [String],
      smoking: { type: String, enum: ["Yes", "No"], default: "No" },
      alcohol: { type: String, enum: ["Yes", "No"], default: "No" },
    },

    medicalReports: [
  {
    description: { type: String, required: true },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  }
],

    role: {
      type: String,
      enum: ["user", "doctor", "admin"],
      required: true,
    },

    isBlocked: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
