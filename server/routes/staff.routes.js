const express = require("express");
const router = express.Router();

const {
  getAllStaff,
  getStaffById,
  updateAvailability,
  createStaff,
  updateStaff,
  deactivateStaff,
  getMyProfile,
} = require("../controllers/staff.controller");

const protect = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");

// Public
router.get("/", getAllStaff);

// Staff — specific string routes BEFORE /:id
router.get("/my-profile", protect, roleCheck("staff"), getMyProfile);
router.put("/availability", protect, roleCheck("staff"), updateAvailability);

// Admin — POST has no :id conflict
router.post("/", protect, roleCheck("admin"), createStaff);

// Parameterised routes LAST
router.get("/:id", getStaffById);
router.put("/:id", protect, roleCheck("admin"), updateStaff);
router.delete("/:id", protect, roleCheck("admin"), deactivateStaff);

module.exports = router;
