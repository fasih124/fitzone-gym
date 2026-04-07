const express = require("express");
const router = express.Router();

const {
  getAvailableSlots,
  bookAppointment,
  cancelAppointment,
  getMyAppointments,
  getStaffSchedule,
  updateAppointmentStatus,
} = require("../controllers/appointment.controller");

const protect = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");

// Public — no auth needed to check available slots
router.get("/slots", getAvailableSlots);

// Customer routes
router.post("/", protect, roleCheck("customer"), bookAppointment);
router.get("/my", protect, roleCheck("customer"), getMyAppointments);
router.put("/:id/cancel", protect, roleCheck("customer"), cancelAppointment);

// Staff routes
router.get("/schedule", protect, roleCheck("staff"), getStaffSchedule);
router.put("/:id/status", protect, roleCheck("staff"), updateAppointmentStatus);

module.exports = router;
