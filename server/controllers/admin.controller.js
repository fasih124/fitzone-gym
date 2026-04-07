const mongoose = require("mongoose");
const User = require("../models/User");
const Staff = require("../models/Staff");
const Appointment = require("../models/Appointment");
const Business = require("../models/Business");
const Service = require("../models/Service");

// ─────────────────────────────────────────────
// GET /api/admin/analytics/overview
// Returns key business metrics for the dashboard
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getAnalyticsOverview = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    // Build date boundaries
    const now = new Date();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    // Run all 6 queries in parallel — much faster than sequential awaits
    const [
      todayCount,
      monthCount,
      totalCustomers,
      totalStaff,
      revenueResult,
      pendingCount,
    ] = await Promise.all([
      // Appointments today
      Appointment.countDocuments({
        businessId,
        date: { $gte: todayStart },
        status: { $in: ["confirmed", "pending"] },
      }),

      // Appointments this month (excluding cancelled)
      Appointment.countDocuments({
        businessId,
        date: { $gte: monthStart },
        status: { $ne: "cancelled" },
      }),

      // Total active customers
      User.countDocuments({
        businessId,
        role: "customer",
        isActive: true,
      }),

      // Total active staff
      Staff.countDocuments({
        businessId,
        isActive: true,
      }),

      // Revenue this month (completed appointments only)
      Appointment.aggregate([
        {
          $match: {
            businessId: new mongoose.Types.ObjectId(businessId),
            date: { $gte: monthStart },
            status: "completed",
          },
        },
        {
          $group: {
            _id: null, // null = group everything into one result
            total: { $sum: "$price" },
          },
        },
      ]),

      // Appointments awaiting action (confirmed but upcoming)
      Appointment.countDocuments({
        businessId,
        date: { $gte: now },
        status: "confirmed",
      }),
    ]);

    res.status(200).json({
      today: todayCount,
      thisMonth: monthCount,
      totalCustomers,
      totalStaff,
      revenueThisMonth: revenueResult[0]?.total || 0,
      // [0]?.total — aggregate returns array, we need first element
      // ?. — safe navigation in case array is empty (no completed appointments)
      upcomingConfirmed: pendingCount,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/analytics/trends
// Appointments per day for last 30 days
// Powers the line chart on admin dashboard
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getAnalyticsTrends = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trends = await Appointment.aggregate([
      {
        // Stage 1 — filter to this business, last 30 days, non-cancelled
        $match: {
          businessId: new mongoose.Types.ObjectId(businessId),
          date: { $gte: thirtyDaysAgo },
          status: { $ne: "cancelled" },
        },
      },
      {
        // Stage 2 — group by date string, count per day
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          count: { $sum: 1 },
        },
      },
      {
        // Stage 3 — sort oldest to newest (left to right on chart)
        $sort: { _id: 1 },
      },
    ]);

    // trends = [{ _id: '2026-02-16', count: 3 }, { _id: '2026-02-17', count: 7 }, ...]
    // Feed this directly into Recharts LineChart data prop on frontend

    res.status(200).json({ trends });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/analytics/busyhours
// Counts appointments per hour slot
// Powers the bar chart showing peak booking times
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getAnalyticsBusyHours = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    const busyHours = await Appointment.aggregate([
      {
        $match: {
          businessId: new mongoose.Types.ObjectId(businessId),
          status: { $ne: "cancelled" },
        },
      },
      {
        // Extract just the hour from startTime string '10:00' → 10
        $addFields: {
          hour: {
            $toInt: { $substr: ["$startTime", 0, 2] },
            // $substr extracts characters: startTime='10:00', position 0, length 2 = '10'
            // $toInt converts '10' to 10
          },
        },
      },
      {
        $group: {
          _id: "$hour", // group by hour number
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 }, // sort 0 → 23 (midnight to 11pm)
      },
      {
        // Rename _id to hour for cleaner frontend usage
        $project: {
          _id: 0, // hide _id
          hour: "$_id", // rename _id to hour
          count: 1, // keep count
        },
      },
    ]);

    // busyHours = [{ hour: 9, count: 12 }, { hour: 10, count: 18 }, ...]

    res.status(200).json({ busyHours });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/analytics/staffperformance
// Per-staff breakdown of appointments and revenue
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getStaffPerformance = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const performance = await Appointment.aggregate([
      {
        $match: {
          businessId: new mongoose.Types.ObjectId(businessId),
          date: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: "$staffId",
          total: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
              // $cond = if/else:  if status==completed add 1, else add 0
            },
          },
          noShow: {
            $sum: {
              $cond: [{ $eq: ["$status", "no-show"] }, 1, 0],
            },
          },
          cancelled: {
            $sum: {
              $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0],
            },
          },
          totalRevenue: { $sum: "$price" },
        },
      },
      { $sort: { total: -1 } }, // busiest staff first
    ]);

    // Populate staff names — aggregate doesn't support populate
    // so we do a separate lookup
    const staffIds = performance.map((p) => p._id);
    const staffProfiles = await Staff.find({
      _id: { $in: staffIds },
    }).populate("userId", "name avatar");

    // Merge performance data with staff names
    const result = performance.map((p) => {
      const staffProfile = staffProfiles.find(
        (s) => s._id.toString() === p._id.toString(),
      );
      return {
        staffId: p._id,
        name: staffProfile?.userId?.name || "Unknown",
        avatar: staffProfile?.userId?.avatar || null,
        speciality: staffProfile?.speciality || "",
        total: p.total,
        completed: p.completed,
        noShow: p.noShow,
        cancelled: p.cancelled,
        totalRevenue: p.totalRevenue || 0,
        completionRate:
          p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0,
        noShowRate: p.total > 0 ? Math.round((p.noShow / p.total) * 100) : 0,
      };
    });

    res.status(200).json({ performance: result });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/customers
// All customers with search and pagination
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getAllCustomers = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    // Pagination params from query string
    // /api/admin/customers?page=2&limit=10&search=sara
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || "";

    // Build search filter
    // If search provided, look in name, email, phone
    const searchFilter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } }, // case-insensitive
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const filter = {
      businessId,
      role: "customer",
      isActive: true,
      ...searchFilter,
    };

    // Run count and data fetch in parallel
    const [customers, total] = await Promise.all([
      User.find(filter)
        .select("name email phone avatar createdAt isVerified")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      customers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/customers/:id
// Single customer with full appointment history
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getCustomerById = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    // 1 — get customer user
    const customer = await User.findOne({
      _id: req.params.id,
      businessId,
      role: "customer",
    }).select("-password -resetToken -resetExpires");

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // 2 — get their full appointment history
    const appointments = await Appointment.find({
      customerId: customer._id,
      businessId,
    })
      .sort({ date: -1 })
      .populate("staffId", "speciality")
      .populate("serviceId", "name price");

    // 3 — calculate customer stats
    const stats = {
      total: appointments.length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
      noShow: appointments.filter((a) => a.status === "no-show").length,
      totalSpent: appointments
        .filter((a) => a.status === "completed")
        .reduce((sum, a) => sum + (a.price || 0), 0),
    };

    res.status(200).json({
      customer,
      appointments,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/settings
// Returns current business settings
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getSettings = async (req, res, next) => {
  try {
    const business = await Business.findById(req.user.businessId);

    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }

    res.status(200).json({ business });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// PUT /api/admin/settings
// Updates business settings
// Access: Private (admin only)
// ─────────────────────────────────────────────

const updateSettings = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      category,
      workingHours,
      bookingRules,
      notificationSettings,
    } = req.body;

    // 1 — fetch the business document first
    const business = await Business.findById(req.user.businessId);
    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }

    // 2 — update simple top-level fields directly
    if (name) business.name = name;
    if (email) business.email = email;
    if (phone) business.phone = phone;
    if (address) business.address = address;
    if (category) business.category = category;

    // 3 — update nested sub-schema objects field by field
    // Then call markModified so Mongoose knows they changed
    if (workingHours) {
      business.workingHours = {
        ...business.workingHours.toObject(), // spread existing values
        ...workingHours, // overwrite with new values
      };
      business.markModified("workingHours");
    }

    if (bookingRules) {
      business.bookingRules = {
        ...business.bookingRules.toObject(),
        ...bookingRules,
      };
      business.markModified("bookingRules");
    }

    if (notificationSettings) {
      business.notificationSettings = {
        ...business.notificationSettings.toObject(),
        ...notificationSettings,
      };
      business.markModified("notificationSettings");
    }

    // 4 — save — Mongoose now knows exactly what changed
    await business.save();

    res.status(200).json({
      message: "Settings updated successfully",
      business,
    });
  } catch (error) {
    next(error);
  }
};
// ─────────────────────────────────────────────
// GET /api/admin/appointments
// All appointments with filters and pagination
// Access: Private (admin only)
// ─────────────────────────────────────────────
const getAllAppointments = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter from query params
    // /api/admin/appointments?status=confirmed&staffId=xxx&startDate=2026-03-01
    const filter = { businessId };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.staffId) filter.staffId = req.query.staffId;

    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) {
        filter.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        const end = new Date(req.query.endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .populate("customerId", "name email phone")
        .populate("staffId", "speciality")
        .populate("serviceId", "name price"),
      Appointment.countDocuments(filter),
    ]);

    res.status(200).json({
      appointments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// POST /api/admin/appointments/walkin
// Admin creates appointment without customer account
// Access: Private (admin only)
// ─────────────────────────────────────────────
const createWalkIn = async (req, res, next) => {
  try {
    const {
      customerName,
      customerPhone,
      staffId,
      date,
      startTime,
      endTime,
      serviceId,
      reason,
    } = req.body;

    if (!customerName || !staffId || !date || !startTime || !endTime) {
      return res.status(400).json({
        message:
          "customerName, staffId, date, startTime and endTime are required",
      });
    }

    // Find or create a minimal customer record for walk-ins
    // Use a placeholder email based on phone or name
    const walkInEmail = customerPhone
      ? `walkin-${customerPhone}@fitzone.local`
      : `walkin-${Date.now()}@fitzone.local`;

    let walkInUser = await User.findOne({
      email: walkInEmail,
      businessId: req.user.businessId,
    });

    if (!walkInUser) {
      walkInUser = await User.create({
        name: customerName,
        email: walkInEmail,
        password: Math.random().toString(36), // random password — walk-in has no account
        role: "customer",
        phone: customerPhone || null,
        businessId: req.user.businessId,
        isVerified: false,
        isActive: true,
      });
    }

    const staff = await Staff.findById(staffId);
    if (!staff) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    let price = null;
    if (serviceId) {
      const service = await Service.findById(serviceId);
      if (service) price = service.price;
    }

    const appointment = await Appointment.create({
      customerId: walkInUser._id,
      staffId,
      businessId: req.user.businessId,
      serviceId: serviceId || null,
      date: new Date(date),
      startTime,
      endTime,
      status: "confirmed",
      reason: reason || `Walk-in: ${customerName}`,
      price,
      reminderSent: true, // no reminder for walk-ins — they're already here
    });

    res.status(201).json({
      message: "Walk-in appointment created successfully",
      appointment,
      customer: {
        id: walkInUser._id,
        name: walkInUser.name,
        phone: walkInUser.phone,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/admin/export
// Downloads appointments as CSV for date range
// Access: Private (admin only)
// ─────────────────────────────────────────────
const exportAppointments = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;
    const { startDate, endDate } = req.query;

    const filter = { businessId };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const appointments = await Appointment.find(filter)
      .sort({ date: 1 })
      .populate("customerId", "name email phone")
      .populate("staffId", "speciality")
      .populate("serviceId", "name");

    // Build CSV manually — no library needed for simple exports
    const headers = [
      "Date",
      "Start Time",
      "End Time",
      "Customer Name",
      "Customer Email",
      "Customer Phone",
      "Staff Speciality",
      "Service",
      "Status",
      "Price",
      "Notes",
    ].join(",");

    const rows = appointments.map((a) => {
      // Wrap fields in quotes to handle commas inside values
      const wrap = (val) => `"${(val || "").toString().replace(/"/g, '""')}"`;
      return [
        wrap(a.date.toDateString()),
        wrap(a.startTime),
        wrap(a.endTime),
        wrap(a.customerId?.name),
        wrap(a.customerId?.email),
        wrap(a.customerId?.phone),
        wrap(a.staffId?.speciality),
        wrap(a.serviceId?.name),
        wrap(a.status),
        wrap(a.price),
        wrap(a.notes),
      ].join(",");
    });

    const csv = [headers, ...rows].join("\n");

    // Set headers to trigger file download in browser
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="appointments-${Date.now()}.csv"`,
    );
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
