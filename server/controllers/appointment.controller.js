const Staff = require("../models/Staff");
const Appointment = require("../models/Appointment");
const Business = require("../models/Business");
const Service = require("../models/Service");
const User = require("../models/User");
const { generateSlots, isSlotInPast } = require("../services/slotGenerator");
const {
  sendConfirmationEmail,
  sendCancellationEmail,
} = require("../services/emailService");

// ─────────────────────────────────────────────
// GET /api/appointments/slots?staffId=X&date=Y
// Returns available time slots
// Access: Public
// ─────────────────────────────────────────────
const getAvailableSlots = async (req, res, next) => {
  try {
    const { staffId, date } = req.query;

    if (!staffId || !date) {
      return res.status(400).json({
        message: "staffId and date are required query parameters",
      });
    }

    const selectedDate = new Date(date);
    if (isNaN(selectedDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    const staff = await Staff.findById(staffId);
    if (!staff || !staff.isActive) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    const dayName = selectedDate
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase();

    const dayAvailability = staff.availability[dayName];
    if (!dayAvailability || !dayAvailability.isWorking) {
      return res.status(200).json({
        slots: [],
        message: `Staff does not work on ${dayName}`,
      });
    }

    const isBlocked = staff.blockedDates.some(
      (blockedDate) =>
        new Date(blockedDate).toDateString() === selectedDate.toDateString(),
    );
    if (isBlocked) {
      return res.status(200).json({
        slots: [],
        message: "Staff is unavailable on this date",
      });
    }

    const business = await Business.findById(staff.businessId);
    const minAdvanceHours = business?.bookingRules?.minAdvanceHours || 1;

    const allSlots = generateSlots(
      dayAvailability.startTime,
      dayAvailability.endTime,
      dayAvailability.slotDuration,
    );

    const futureSlots = allSlots.filter(
      (slot) => !isSlotInPast(selectedDate, slot.start, minAdvanceHours),
    );

    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const bookedAppointments = await Appointment.find({
      staffId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ["confirmed", "pending"] },
    });

    const bookedTimes = bookedAppointments.map((appt) => appt.startTime);

    const availableSlots = futureSlots.filter(
      (slot) => !bookedTimes.includes(slot.start),
    );

    res.status(200).json({
      slots: availableSlots,
      date: selectedDate.toDateString(),
      staffId,
      day: dayName,
      totalAvailable: availableSlots.length,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// POST /api/appointments
// Customer books a slot
// Access: Private (customer only)
// ─────────────────────────────────────────────
const bookAppointment = async (req, res, next) => {
  try {
    const { staffId, date, startTime, endTime, serviceId, reason } = req.body;

    // 1 — validate required fields
    if (!staffId || !date || !startTime || !endTime) {
      return res.status(400).json({
        message: "staffId, date, startTime and endTime are required",
      });
    }

    // 2 — confirm staff exists and is active
    const staff = await Staff.findById(staffId);
    if (!staff || !staff.isActive) {
      return res.status(404).json({ message: "Staff member not found" });
    }

    // 3 — double check the slot is still available
    // This prevents race conditions where two customers book the same slot
    // simultaneously — the second one gets rejected here
    const selectedDate = new Date(date);
    // Set the actual appointment time on the date object
    // This makes the cron window query work correctly
    const [apptH, apptM] = startTime.split(":").map(Number);
    selectedDate.setHours(apptH, apptM, 0, 0);

    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingBooking = await Appointment.findOne({
      staffId,
      date: { $gte: startOfDay, $lte: endOfDay },
      startTime,
      status: { $in: ["confirmed", "pending"] },
    });

    if (existingBooking) {
      return res.status(409).json({
        message:
          "This slot was just booked by someone else. Please select another slot.",
      });
    }

    // 4 — get service price to snapshot (if service provided)
    let price = null;
    if (serviceId) {
      const service = await Service.findById(serviceId);
      if (service) price = service.price;
      // price snapshotted NOW — future price changes won't affect this booking
    }

    // 5 — create the appointment
    const appointment = await Appointment.create({
      customerId: req.user._id, // from auth middleware
      staffId,
      businessId: staff.businessId, // taken from staff — not trusted from client
      serviceId: serviceId || null,
      date: selectedDate,
      startTime,
      endTime,
      status: "confirmed",
      reason: reason || null,
      price,
      reminderSent: false,
    });

    // 6 — populate for email content
    const populated = await Appointment.findById(appointment._id)
      .populate("customerId", "name email")
      .populate("staffId", "speciality")
      .populate("serviceId", "name");

    // 7 — send confirmation email to customer
    const business = await Business.findById(staff.businessId);
    if (business?.notificationSettings?.sendEmailConfirmation) {
      sendConfirmationEmail(
        populated,
        populated.customerId.name,
        populated.customerId.email,
      );
    }
    res.status(201).json({
      message: "Appointment booked successfully",
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// PUT /api/appointments/:id/cancel
// Customer cancels their own appointment
// Access: Private (customer only)
// ─────────────────────────────────────────────
const cancelAppointment = async (req, res, next) => {
  try {
    // 1 — find the appointment
    const appointment = await Appointment.findById(req.params.id)
      .populate("customerId", "name email")
      .populate("staffId", "speciality businessId");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // 2 — confirm this customer owns this appointment
    // .toString() needed because ObjectId !== string comparison
    if (appointment.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You can only cancel your own appointments",
      });
    }

    // 3 — check appointment is still cancellable
    if (
      appointment.status !== "confirmed" &&
      appointment.status !== "pending"
    ) {
      return res.status(400).json({
        message: `Cannot cancel an appointment with status: ${appointment.status}`,
      });
    }

    // 4 — check cancellation window
    const business = await Business.findById(appointment.staffId.businessId);
    const cancellationHours = business?.bookingRules?.cancellationHours || 2;

    const appointmentDateTime = new Date(appointment.date);
    const [h, m] = appointment.startTime.split(":").map(Number);
    appointmentDateTime.setHours(h, m, 0, 0);

    const hoursUntilAppointment =
      (appointmentDateTime - new Date()) / (1000 * 60 * 60);

    if (hoursUntilAppointment < cancellationHours) {
      return res.status(400).json({
        message: `Cancellations must be made at least ${cancellationHours} hours in advance`,
      });
    }

    // 5 — update status
    const cancelled = await Appointment.findByIdAndUpdate(
      req.params.id,
      {
        status: "cancelled",
        cancelledBy: "customer",
        cancelReason: req.body.reason || null,
      },
      { returnDocument: "after" },
    );

    // 6 — send cancellation email
    sendCancellationEmail(
      appointment,
      appointment.customerId.name,
      appointment.customerId.email,
      req.body.reason,
    );

    res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment: cancelled,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/appointments/my
// Customer views their own appointments
// Access: Private (customer only)
// ─────────────────────────────────────────────
const getMyAppointments = async (req, res, next) => {
  try {
    const now = new Date();

    // upcoming — date is in the future, sorted soonest first
    const upcoming = await Appointment.find({
      customerId: req.user._id,
      date: { $gte: now },
      status: { $in: ["confirmed", "pending"] },
    })
      .sort({ date: 1, startTime: 1 })
      .populate("staffId", "speciality userId")
      .populate("serviceId", "name duration price");

    // past — date is in the past OR status is completed/cancelled/no-show
    const past = await Appointment.find({
      customerId: req.user._id,
      $or: [
        { date: { $lt: now } },
        { status: { $in: ["completed", "cancelled", "no-show"] } },
      ],
    })
      .sort({ date: -1 }) // newest first
      .populate("staffId", "speciality userId")
      .populate("serviceId", "name duration price");

    res.status(200).json({
      upcoming,
      past,
      totalUpcoming: upcoming.length,
      totalPast: past.length,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// GET /api/appointments/schedule
// Staff views their own schedule
// Access: Private (staff only)
// ─────────────────────────────────────────────
const getStaffSchedule = async (req, res, next) => {
  try {
    // 1 — find the staff profile for the logged-in user
    const staffProfile = await Staff.findOne({ userId: req.user._id });
    if (!staffProfile) {
      return res.status(404).json({ message: "Staff profile not found" });
    }

    // 2 — build today's date range
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // 3 — get today's appointments
    const todayAppointments = await Appointment.find({
      staffId: staffProfile._id,
      date: { $gte: todayStart, $lte: todayEnd },
      status: { $in: ["confirmed", "pending"] },
    })
      .sort({ startTime: 1 }) // chronological order
      .populate("customerId", "name email phone")
      .populate("serviceId", "name duration");

    // 4 — get upcoming appointments (next 7 days, not including today)
    const weekAhead = new Date();
    weekAhead.setDate(weekAhead.getDate() + 7);
    weekAhead.setHours(23, 59, 59, 999);

    const upcomingAppointments = await Appointment.find({
      staffId: staffProfile._id,
      date: { $gt: todayEnd, $lte: weekAhead },
      status: { $in: ["confirmed", "pending"] },
    })
      .sort({ date: 1, startTime: 1 })
      .populate("customerId", "name email phone")
      .populate("serviceId", "name duration");

    res.status(200).json({
      today: todayAppointments,
      upcoming: upcomingAppointments,
      totalToday: todayAppointments.length,
      totalUpcoming: upcomingAppointments.length,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// PUT /api/appointments/:id/status
// Staff updates appointment status (complete or no-show)
// Access: Private (staff only)
// ─────────────────────────────────────────────
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    // 1 — validate status value
    const allowedStatuses = ["completed", "no-show"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be either completed or no-show",
      });
    }

    // 2 — find the appointment
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // 3 — confirm this appointment belongs to the logged-in staff
    const staffProfile = await Staff.findOne({ userId: req.user._id });
    if (!staffProfile) {
      return res.status(404).json({ message: "Staff profile not found" });
    }

    if (appointment.staffId.toString() !== staffProfile._id.toString()) {
      return res.status(403).json({
        message: "You can only update your own appointments",
      });
    }

    // 4 — only confirmed appointments can be updated
    if (appointment.status !== "confirmed") {
      return res.status(400).json({
        message: `Cannot update an appointment with status: ${appointment.status}`,
      });
    }

    // 5 — update status and optional session notes
    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      {
        status,
        notes: notes || null,
        // notes are only meaningful on completed appointments
        // but we allow saving them regardless for flexibility
      },
      { returnDocument: "after" },
    ).populate("customerId", "name email");

    res.status(200).json({
      message: `Appointment marked as ${status}`,
      appointment: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableSlots,
  bookAppointment,
  cancelAppointment,
  getMyAppointments,
  getStaffSchedule,
  updateAppointmentStatus,
};
