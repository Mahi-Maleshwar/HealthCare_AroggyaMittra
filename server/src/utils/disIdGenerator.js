const DoctorProfile = require("../models/DoctorProfile.model");

// Generate unique DIS ID: DIS + 7 numeric characters
const generateDisId = async () => {
  let disId;
  let isUnique = false;

  while (!isUnique) {
    const randomNum = Math.floor(1000000 + Math.random() * 9000000);
    disId = `DIS${randomNum}`;

    const exists = await DoctorProfile.findOne({ disId });
    if (!exists) {
      isUnique = true;
    }
  }

  return disId;
};

module.exports = { generateDisId };

