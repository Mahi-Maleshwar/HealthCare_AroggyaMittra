const express = require("express");
const router = express.Router();

router.get("/ping", (req, res) => {
  res.json({
    success: true,
    message: "Backend is connected successfully 🚀",
  });
});

module.exports = router;
