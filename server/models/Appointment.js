const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
      // who booked the appointment
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      required: [true, "Staff member is required"],
      // which staff member the appointment is with
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: [true, "Business is required"],
      // which business this appointment belongs to
      // critical for multi-tenant — admin only sees their own business appointments
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
      // optional — walk-in appointments may not have a service selected
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      // stored as full Date object — makes range queries easy
      // example: find all appointments between Jan 1 and Jan 31
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      // stored as 'HH:MM' string — matches exactly with slot generator output
      // example: '10:00'
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      // example: '10:30'
      // slot generator sets this — customer never manually enters it
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled", "no-show"],
      default: "confirmed",
      // pending   — booked but not yet confirmed (optional flow)
      // confirmed — active booking, reminder will be sent
      // completed — staff marked as done, notes may be attached
      // cancelled — cancelled by customer, staff or admin
      // no-show   — customer never showed up — tracked for analytics
    },
    notes: {
      type: String,
      default: null,
      // written by staff AFTER the appointment is completed
      // example: 'Customer responded well to treatment, follow up in 2 weeks'
    },
    reason: {
      type: String,
      default: null,
      // written by customer WHEN booking
      // example: 'Lower back pain, first visit'
    },
    cancelledBy: {
      type: String,
      enum: ["customer", "staff", "admin", null],
      default: null,
      // set when status becomes cancelled
      // tells you WHO cancelled — important for analytics and disputes
    },
    cancelReason: {
      type: String,
      default: null,
      // optional reason given at cancellation
    },
    reminderSent: {
      type: Boolean,
      default: false,
      // the cron job sets this to true after sending reminder email
      // prevents the same appointment getting a second reminder next hour
      // this field is the duplicate-reminder prevention mechanism
    },
    price: {
      type: Number,
      default: null,
      // copied from Service at booking time — not referenced live
      // reason: if service price changes later, historical bookings keep original price
    },
  },
  {
    timestamps: true, // createdAt = when booking was made, updatedAt = last status change
  },
);

// INDEXES — these are critical for performance
// Without indexes, every query scans the entire collection

// Staff schedule queries: 'show me all appointments for staffId X on date Y'
// This is the most frequent query in the system — runs on every slot check
appointmentSchema.index({ staffId: 1, date: 1 });

// Customer history queries: 'show me all appointments for customerId X sorted by date'
appointmentSchema.index({ customerId: 1, date: -1 }); // -1 = newest first

// Admin analytics queries: 'show me all appointments for businessId X in date range'
appointmentSchema.index({ businessId: 1, date: 1 });

// Reminder cron job query: 'find confirmed appointments in next 24hrs with reminderSent=false'
appointmentSchema.index({ date: 1, status: 1, reminderSent: 1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
