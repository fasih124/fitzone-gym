const express = require("express");
const router = express.Router();

const {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getAnalyticsBusyHours,
  getStaffPerformance,
  getAllCustomers,
  getCustomerById,
  getSettings,
  updateSettings,
  getAllAppointments,
  createWalkIn,
  exportAppointments,
} = require("../controllers/admin.controller");

const protect = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");

// All admin routes require login + admin role
// Apply both middleware once here instead of repeating on every route
router.use(protect);
router.use(roleCheck("admin"));

// Analytics
router.get("/analytics/overview", getAnalyticsOverview);
router.get("/analytics/trends", getAnalyticsTrends);
router.get("/analytics/busyhours", getAnalyticsBusyHours);
router.get("/analytics/staffperformance", getStaffPerformance);

// Customers
router.get("/customers", getAllCustomers);
router.get("/customers/:id", getCustomerById);

// Appointments
router.get("/appointments", getAllAppointments);
router.post("/appointments/walkin", createWalkIn);

// Settings
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

// Export
router.get("/export", exportAppointments);

module.exports = router;
