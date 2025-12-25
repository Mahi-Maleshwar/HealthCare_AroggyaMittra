// Validation utilities

const validateEmail = (email) => {
  return email && email.endsWith("@gmail.com");
};

const validatePhone = (phone) => {
  return phone && /^\d{10}$/.test(phone);
};

const validateLicense = (license) => {
  return license && /^\d{12}$/.test(license);
};

const validateAadhaar = (aadhaar) => {
  return aadhaar && /^\d{12}$/.test(aadhaar);
};

const validatePassword = (password) => {
  // At least 8 characters and at least one special character
  return password && password.length >= 8 && /[!@#$%^&*(),.?":{}|<>]/.test(password);
};

const validateOTP = (otp) => {
  return otp && /^\d{6}$/.test(otp);
};

module.exports = {
  validateEmail,
  validatePhone,
  validateLicense,
  validateAadhaar,
  validatePassword,
  validateOTP,
};

