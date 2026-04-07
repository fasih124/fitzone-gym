const mongoose = require("mongoose");

// Working hours sub-schema
// Defines when the business is open overall
// Individual staff availability is set separately in Staff model
const workingHoursSchema = new mongoose.Schema(
  {
    openTime: {
      type: String,
      default: "09:00",
      // overall business opening time
      // used as a fallback and for display on public pages
    },
    closeTime: {
      type: String,
      default: "18:00",
    },
    workingDays: {
      type: [String],
      default: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      // days the business operates
      // frontend uses this to disable weekends on the date picker
      // example: salon open 7 days, gym closed sundays
    },
  },
  { _id: false },
);

// Booking rules sub-schema
// These are the business logic rules that govern what customers can and cannot do
const bookingRulesSchema = new mongoose.Schema(
  {
    minAdvanceHours: {
      type: Number,
      default: 1,
      // customer cannot book a slot less than X hours from now
      // example: minAdvanceHours = 2 means no same-day bookings within 2 hours
      // slot generator removes slots that fall within this window
    },
    maxAdvanceDays: {
      type: Number,
      default: 30,
      // customer cannot book more than X days into the future
      // example: maxAdvanceDays = 14 means only 2 weeks ahead visible
      // frontend date picker disables dates beyond this
    },
    cancellationHours: {
      type: Number,
      default: 2,
      // customer cannot cancel within X hours of appointment
      // example: cancellationHours = 24 means must cancel day before
      // cancel route checks this before allowing cancellation
    },
  },
  { _id: false },
);

// Notification settings sub-schema
// Controls which automated emails are sent and when
const notificationSettingsSchema = new mongoose.Schema(
  {
    sendEmailConfirmation: {
      type: Boolean,
      default: true,
      // if true — send confirmation email immediately after booking
      // admin can turn this off if business handles confirmations manually
    },
    sendEmailReminder: {
      type: Boolean,
      default: true,
      // if true — cron job sends reminder email before appointment
      // reminder job checks this before sending any email
    },
    reminderHoursBefore: {
      type: Number,
      default: 24,
      // how many hours before appointment to send reminder
      // default 24 hours — some businesses prefer 2 or 48
      // cron job uses this value when calculating the time window
    },
  },
  { _id: false },
);

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Business name is required"],
      trim: true,
      // example: 'FitZone Gym', 'Style Studio', 'Peak Performance'
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      // URL-friendly version of name
      // example: 'fitzone-gym', 'style-studio'
      // used in public URLs: yourdomain.com/book/fitzone-gym
      // generated automatically from name on creation
    },
    logo: {
      type: String,
      default: null,
      // Cloudinary URL — same pattern as User avatar
    },
    email: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
      // business contact email — shown on public pages
      // different from admin user's login email
    },
    phone: {
      type: String,
      default: null,
    },
    address: {
      type: String,
      default: null,
      // shown on public booking page
    },
    category: {
      type: String,
      enum: [
        "gym",
        "salon",
        "studio",
        "tutor",
        "consultant",
        "clinic",
        "other",
      ],
      default: "other",
      // used for frontend display customization
      // example: 'gym' shows 'trainer' label, 'salon' shows 'stylist' label
    },

    // Nested sub-schemas — stored as embedded objects, not separate collections
    workingHours: {
      type: workingHoursSchema,
      default: () => ({}), // () => ({}) ensures each document gets its own default object
    },
    bookingRules: {
      type: bookingRulesSchema,
      default: () => ({}),
    },
    notificationSettings: {
      type: notificationSettingsSchema,
      default: () => ({}),
    },

    isActive: {
      type: Boolean,
      default: true,
      // platform-level switch — if false, entire business is inaccessible
      // useful if a business stops paying or violates terms
    },
  },
  {
    timestamps: true,
  },
);

// Pre-save hook — auto generate slug from business name
// So admin never has to type a slug manually
businessSchema.pre("save", function () {
  if (this.isModified("name") || this.isNew) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "") // remove special characters
      .replace(/\s+/g, "-") // replace spaces with hyphens
      .replace(/-+/g, "-"); // collapse multiple hyphens into one
  }
});

module.exports = mongoose.model("Business", businessSchema);
