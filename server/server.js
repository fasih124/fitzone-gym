const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const { verifyEmailConnection } = require("./config/email");
const { startReminderJob } = require("./services/reminderJob");

const app = express();

connectDB();
verifyEmailConnection(); // logs whether email is ready

// Register all models on startup
require("./models/User");
require("./models/Staff");
require("./models/Appointment");
require("./models/Business");
require("./models/Service");

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/appointments", require("./routes/appointment.routes"));
app.use("/api/staff", require("./routes/staff.routes"));
app.use("/api/admin", require("./routes/admin.routes"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "Server is running",
    models: ["User", "Staff", "Appointment", "Business", "Service"],
  });
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  // Don't exit — keep running
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  // Don't exit — keep running
});

// Global error handler (must stay last)
app.use(require("./middleware/errorHandler"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // Start cron job AFTER server is listening
  // This ensures DB is connected before job runs
  startReminderJob();
});
