const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// 🔑 Load env FIRST
dotenv.config();

// 🔑 Then connect DB
connectDB();

const app = express();


app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json()); // for application/json
app.use(express.urlencoded({ extended: true })); // for form-data (non-file)

app.use("/api/auth", require("./routes/auth.routes"));

app.use("/api/doctor", require("./routes/doctorProfile.routes"))

app.get("/api/test/ping", (req, res) => {
  res.json({ message: "Backend is alive 🚀" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
