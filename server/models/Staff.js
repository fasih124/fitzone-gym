const mongoose = require("mongoose");

// This sub-schema is reused for each day of the week
// It lives inside staffSchema — not a separate collection
const availabilityDaySchema = new mongoose.Schema(
  {
    isWorking: {
      type: Boolean,
      default: false, // off by default — admin must activate each day
    },
    startTime: {
      type: String,
      default: "09:00", // stored as 'HH:MM' string — simple to compare and display
    },
    endTime: {
      type: String,
      default: "17:00",
    },
    slotDuration: {
      type: Number,
      default: 30, // minutes — controls how slots are generated (15, 20, 30, 45, 60)
    },
  },
  { _id: false }, // no separate ID for sub-documents — they're part of the parent
);

const staffSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "userId is required"],
      unique: true, // one staff profile per user — no duplicates
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: [true, "businessId is required"],
    },
    bio: {
      type: String,
      default: null, // shown on public staff profile page
    },
    speciality: {
      type: String,
      default: null, // 'Personal Trainer', 'Hair Stylist', 'Math Tutor' etc
    },
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service", // which services this staff member can perform
      },
    ],

    // One availabilityDaySchema object per day
    // This is what the slot generator reads
    availability: {
      monday: { type: availabilityDaySchema, default: () => ({}) },
      tuesday: { type: availabilityDaySchema, default: () => ({}) },
      wednesday: { type: availabilityDaySchema, default: () => ({}) },
      thursday: { type: availabilityDaySchema, default: () => ({}) },
      friday: { type: availabilityDaySchema, default: () => ({}) },
      saturday: { type: availabilityDaySchema, default: () => ({}) },
      sunday: { type: availabilityDaySchema, default: () => ({}) },
    },

    blockedDates: [
      {
        type: Date, // vacation days, sick days, holidays
        // slot generator checks this array before returning any slots
      },
    ],

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true, // admin sets false to deactivate — never hard delete
    },
  },
  {
    timestamps: true,
  },
);

// Virtual field — not stored in DB but available when you query
// Lets you do staff.fullProfile to get user details without extra queries
staffSchema.virtual("fullProfile", {
  ref: "User",
  localField: "userId",
  foreignField: "_id",
  justOne: true,
});

module.exports = mongoose.model("Staff", staffSchema);
