const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    otp: { type: String },
    otpExpires: { type: Date },
  },
  { timestamps: true }
);

// No pre-save hook - password hashing is handled manually in controllers

module.exports = mongoose.model("Admin", adminSchema);

