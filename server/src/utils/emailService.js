const nodemailer = require("nodemailer");

// Verify email configuration
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.warn("⚠️  EMAIL_USER or EMAIL_PASS not set in environment variables");
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify transporter configuration (non-blocking)
let emailConfigured = false;
transporter.verify(function (error, success) {
  if (error) {
    console.warn("⚠️  Email transporter verification failed:", error.message);
    console.warn("💡 Email functionality will be disabled. To enable emails:");
    console.warn("   1. Enable 2-Factor Authentication on your Gmail account");
    console.warn("   2. Generate an App Password (not your regular password)");
    console.warn("   3. Set EMAIL_USER and EMAIL_PASS in your .env file");
    console.warn("   4. Restart the server");
    emailConfigured = false;
  } else {
    console.log("✅ Email transporter is ready to send emails");
    emailConfigured = true;
  }
});

const sendOTPEmail = async (email, otp, purpose = "verification") => {
  // Check if email is configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("⚠️  Email not configured. OTP would be:", otp);
    return false;
  }

  try {
    const subject = purpose === "verification" 
      ? "Your OTP for ArogyaMittra Verification" 
      : "Your OTP for ArogyaMittra Login";

    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>ArogyaMittra</h2>
        <p>Your OTP for ${purpose === "verification" ? "verification" : "login"} is:</p>
        <h1 style="color: #2563eb; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      html,
    });

    return true;
  } catch (error) {
    console.error("Email sending error:", error.message);
    if (error.code === "EAUTH") {
      console.error("❌ Gmail authentication failed. Please check your EMAIL_USER and EMAIL_PASS in .env");
      console.error("💡 You need to use a Gmail App Password, not your regular password.");
      console.error("   Steps: Gmail Account → Security → 2-Step Verification → App Passwords");
    }
    return false;
  }
};

const sendDoctorApprovalEmail = async (email, disId, verificationLink) => {
  // Check if email is configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("⚠️  Email not configured. Doctor approval email would be sent to:", email);
    console.warn("   DIS ID:", disId);
    console.warn("   Verification Link:", verificationLink);
    return false;
  }

  try {
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Congratulations! Your Doctor Registration is Approved</h2>
        <p>Your DIS ID is: <strong>${disId}</strong></p>
        <p>Please click the link below to set your password:</p>
        <a href="${verificationLink}" style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">
          Set Password
        </a>
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Doctor Registration Approved - Set Your Password",
      html,
    });

    return true;
  } catch (error) {
    console.error("Email sending error:", error.message);
    if (error.code === "EAUTH") {
      console.error("❌ Gmail authentication failed. Please check your EMAIL_USER and EMAIL_PASS in .env");
      console.error("💡 You need to use a Gmail App Password, not your regular password.");
      console.error("   Steps: Gmail Account → Security → 2-Step Verification → App Passwords");
    }
    return false;
  }
};

module.exports = { sendOTPEmail, sendDoctorApprovalEmail };

