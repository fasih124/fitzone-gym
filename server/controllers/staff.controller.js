const mongoose = require("mongoose");
const User = require("../models/User");
const Staff = require("../models/Staff");
const Appointment = require("../models/Appointment");

// ─────────────────────────────────────────────
// GET /api/staff
// Returns all active staff for a business
// Access: Public
// ─────────────────────────────────────────────
const getAllStaff = async (req, res, next) => {
  try {
    // businessId comes from query param for public routes
    // public booking page sends: /api/staff?businessId=xxx
    const { businessId } = req.query;

    if (!businessId) {
      return res.status(400).json({ message: "businessId is required" });
    }

    const staffList = await Staff.find({
      businessId,
      isActive: true,
    })
      .populate("userId", "name email avatar") // name + photo from User
      .populate("services", "name duration price") // service details
      .select("-blockedDates -__v"); // hide internal fields

    // Shape the response — merge userId fields into the staff object
    // so frontend gets one clean object per staff member
    const shaped = staffList.map((s) => ({
      id: s._id,
      name: s.userId?.name,
      email: s.userId?.email,
      avatar: s.userId?.avatar,
      speciality: s.speciality,
      bio: s.bio,
      rating: s.rating,
      totalReviews: s.totalReviews,
      services: s.services,
      workingDays: getWorkingDays(s.availability),
    }));

    res.status(200).json({
      staff: shaped,
      total: shaped.length,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// HELPER — extract which days a staff member works
// Used in public listing so frontend can show working days
// ─────────────────────────────────────────────
const getWorkingDays = (availability) => {
  if (!availability) return [];
  return Object.keys(availability).filter(
    (day) => availability[day]?.isWorking === true,
  );
  // returns: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
};

// ─────────────────────────────────────────────
// GET /api/staff/:id
// Returns single staff profile with full details
// Access: Public
// ─────────────────────────────────────────────
const getStaffById = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id)
      .populate("userId", "name email avatar phone")
      .populate("services", "name description duration price isActive");

    // 🛑 ADD THIS CHECK
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid staff ID" });
    }

    if (!staff || !staff.isActive) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    // Build availability summary for public display
    // Only show working days with their hours — hide non-working days
    const availabilitySummary = {};
    Object.keys(staff.availability).forEach((day) => {
      const dayData = staff.availability[day];
      if (dayData?.isWorking) {
        availabilitySummary[day] = {
          startTime: dayData.startTime,
          endTime: dayData.endTime,
          slotDuration: dayData.slotDuration,
        };
      }
    });

    res.status(200).json({
      staff: {
        id: staff._id,
        name: staff.userId?.name,
        email: staff.userId?.email,
        avatar: staff.userId?.avatar,
        phone: staff.userId?.phone,
        speciality: staff.speciality,
        bio: staff.bio,
        rating: staff.rating,
        totalReviews: staff.totalReviews,
        services: staff.services.filter((s) => s.isActive),
        availabilitySummary,
        businessId: staff.businessId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// PUT /api/staff/availability
// Staff updates their own working hours and blocked dates
// Access: Private (staff only)
// ─────────────────────────────────────────────

const updateAvailability = async (req, res, next) => {
  try {
    const { availability, blockedDates } = req.body;

    // 1 — find staff profile
    const staffProfile = await Staff.findOne({ userId: req.user._id });
    if (!staffProfile) {
      return res.status(404).json({ message: "Staff profile not found" });
    }

    // 2 — validate availability if provided
    if (availability) {
      const validDays = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ];

      for (const day of Object.keys(availability)) {
        if (!validDays.includes(day)) {
          return res.status(400).json({ message: `Invalid day: ${day}` });
        }

        const dayData = availability[day];
        const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;

        if (dayData.startTime && !timeRegex.test(dayData.startTime)) {
          return res.status(400).json({
            message: `Invalid startTime format for ${day} — use HH:MM`,
          });
        }
        if (dayData.endTime && !timeRegex.test(dayData.endTime)) {
          return res.status(400).json({
            message: `Invalid endTime format for ${day} — use HH:MM`,
          });
        }
        if (dayData.isWorking && dayData.startTime && dayData.endTime) {
          const [sh, sm] = dayData.startTime.split(":").map(Number);
          const [eh, em] = dayData.endTime.split(":").map(Number);
          if (sh * 60 + sm >= eh * 60 + em) {
            return res.status(400).json({
              message: `startTime must be before endTime for ${day}`,
            });
          }
        }
        const validDurations = [15, 20, 30, 45, 60, 90];
        if (
          dayData.slotDuration &&
          !validDurations.includes(dayData.slotDuration)
        ) {
          return res.status(400).json({
            message: `Invalid slotDuration for ${day} — allowed: ${validDurations.join(", ")}`,
          });
        }
      }
    }

    // 3 — apply changes directly on the fetched document
    // This approach works correctly with Mongoose nested sub-schemas
    if (availability) {
      Object.keys(availability).forEach((day) => {
        staffProfile.availability[day] = {
          isWorking:
            availability[day].isWorking ??
            staffProfile.availability[day].isWorking,
          startTime:
            availability[day].startTime ??
            staffProfile.availability[day].startTime,
          endTime:
            availability[day].endTime ?? staffProfile.availability[day].endTime,
          slotDuration:
            availability[day].slotDuration ??
            staffProfile.availability[day].slotDuration,
        };
      });

      // CRITICAL — tell Mongoose that this nested object changed
      // Without this line, Mongoose skips saving nested object changes
      // because it cannot detect mutations inside sub-documents automatically
      staffProfile.markModified("availability");
    }

    if (blockedDates !== undefined) {
      staffProfile.blockedDates = blockedDates.map((d) => new Date(d));
    }

    // 4 — save the document
    // pre-save hook runs but isModified('password') = false so no re-hash
    await staffProfile.save();

    res.status(200).json({
      message: "Availability updated successfully",
      availability: staffProfile.availability,
      blockedDates: staffProfile.blockedDates,
    });
  } catch (error) {
    next(error);
  }
};
// ─────────────────────────────────────────────
// POST /api/staff
// Admin creates a new staff member
// Creates User account + Staff profile in one request
// Access: Private (admin only)
// ─────────────────────────────────────────────
const createStaff = async (req, res, next) => {
  // Start a session for the transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      name,
      email,
      password,
      phone,
      speciality,
      bio,
      services,
      availability,
    } = req.body;

    // 1 — validate required fields
    if (!name || !email || !password || !speciality) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: "name, email, password and speciality are required",
      });
    }

    // 2 — check email not already taken
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Email already in use" });
    }

    // 3 — create User account
    // Wrap in array because transactions require array form with session
    const [staffUser] = await User.create(
      [
        {
          name,
          email,
          password,
          role: "staff",
          phone: phone || null,
          businessId: req.user.businessId,
          isVerified: true,
          isActive: true,
        },
      ],
      { session },
    );

    // 4 — create Staff profile
    const [staffProfile] = await Staff.create(
      [
        {
          userId: staffUser._id,
          businessId: req.user.businessId,
          speciality,
          bio: bio || null,
          services: services || [],
          availability: availability || {
            monday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "17:00",
              slotDuration: 60,
            },
            tuesday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "17:00",
              slotDuration: 60,
            },
            wednesday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "17:00",
              slotDuration: 60,
            },
            thursday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "17:00",
              slotDuration: 60,
            },
            friday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "17:00",
              slotDuration: 60,
            },
            saturday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "13:00",
              slotDuration: 60,
            },
            sunday: {
              isWorking: false,
              startTime: "09:00",
              endTime: "13:00",
              slotDuration: 60,
            },
          },
        },
      ],
      { session },
    );

    // 5 — both succeeded — commit the transaction
    // Both documents are saved to MongoDB permanently only after this line
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      message: "Staff member created successfully",
      user: {
        id: staffUser._id,
        name: staffUser.name,
        email: staffUser.email,
        role: staffUser.role,
      },
      profile: {
        id: staffProfile._id,
        speciality: staffProfile.speciality,
        businessId: staffProfile.businessId,
      },
    });
  } catch (error) {
    // Something failed — roll back BOTH operations
    // If User was created but Staff failed, User creation is undone
    await session.abortTransaction();
    session.endSession();

    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already in use" });
    }
    next(error);
  }
};

// ─────────────────────────────────────────────
// PUT /api/staff/:id
// Admin updates any staff member's profile
// Access: Private (admin only)
// ─────────────────────────────────────────────
const updateStaff = async (req, res, next) => {
  try {
    const { name, phone, speciality, bio, services } = req.body;

    // 1 — find staff profile
    const staffProfile = await Staff.findById(req.params.id);
    if (!staffProfile) {
      return res.status(404).json({ message: "Staff profile not found" });
    }

    // 2 — confirm staff belongs to admin's business
    if (staffProfile.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(403).json({
        message: "You can only update staff from your own business",
      });
    }

    // 3 — update User document if name or phone provided
    if (name || phone) {
      await User.findByIdAndUpdate(staffProfile.userId, {
        ...(name && { name }),
        ...(phone && { phone }),
      });
    }

    // 4 — update Staff profile
    const updatedProfile = await Staff.findByIdAndUpdate(
      req.params.id,
      {
        ...(speciality !== undefined && { speciality }),
        ...(bio !== undefined && { bio }),
        ...(services !== undefined && { services }),
      },
      { returnDocument: "after" },
    )
      .populate("userId", "name email phone avatar")
      .populate("services", "name duration price");

    res.status(200).json({
      message: "Staff updated successfully",
      staff: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// DELETE /api/staff/:id
// Admin deactivates a staff member (never hard delete)
// Access: Private (admin only)
// ─────────────────────────────────────────────
const deactivateStaff = async (req, res, next) => {
  try {
    // 1 — find staff profile
    const staffProfile = await Staff.findById(req.params.id);
    if (!staffProfile) {
      return res.status(404).json({ message: "Staff profile not found" });
    }

    // 2 — confirm belongs to admin's business
    if (staffProfile.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(403).json({
        message: "You can only deactivate staff from your own business",
      });
    }

    // 3 — check if they have upcoming confirmed appointments
    const upcomingAppointments = await Appointment.countDocuments({
      staffId: staffProfile._id,
      date: { $gte: new Date() },
      status: { $in: ["confirmed", "pending"] },
    });

    if (upcomingAppointments > 0) {
      return res.status(400).json({
        message: `Cannot deactivate — staff has ${upcomingAppointments} upcoming appointment(s). Cancel or reassign them first.`,
      });
    }

    // 4 — deactivate both User and Staff
    await User.findByIdAndUpdate(staffProfile.userId, { isActive: false });
    await Staff.findByIdAndUpdate(staffProfile._id, { isActive: false });

    res.status(200).json({
      message: "Staff member deactivated successfully",
      note: "All booking history has been preserved",
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/staff/my-profile
// Staff views their own full profile
// Access: Private (staff only)
// ─────────────────────────────────────────────
const getMyProfile = async (req, res, next) => {
  try {
    const staffProfile = await Staff.findOne({ userId: req.user._id }).populate(
      "services",
      "name description duration price isActive",
    );

    if (!staffProfile) {
      return res.status(404).json({ message: "Staff profile not found" });
    }

    res.status(200).json({
      profile: {
        id: staffProfile._id,
        userId: req.user._id,
        name: req.user.name,
        email: req.user.email,
        avatar: req.user.avatar,
        phone: req.user.phone,
        speciality: staffProfile.speciality,
        bio: staffProfile.bio,
        rating: staffProfile.rating,
        totalReviews: staffProfile.totalReviews,
        services: staffProfile.services,
        availability: staffProfile.availability,
        blockedDates: staffProfile.blockedDates,
        businessId: staffProfile.businessId,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllStaff,
  getStaffById,
  updateAvailability,
  createStaff,
  updateStaff,
  deactivateStaff,
  getMyProfile,
};
