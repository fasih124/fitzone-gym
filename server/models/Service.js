const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: [true, "Business is required"],
      // every service belongs to one business
      // a gym's services are never visible to a salon's customers
    },
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
      // examples: 'Haircut', '1hr Personal Training', 'Math Tutoring Session'
    },
    description: {
      type: String,
      default: null,
      // shown on public booking page below the service name
      // example: 'Full haircut with wash and blow dry included'
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [5, "Duration must be at least 5 minutes"],
      // in minutes — this is what drives slot duration
      // example: 30 means a 30-minute slot is blocked when this service is booked
      // staff slotDuration in Staff model should match or be a multiple of this
    },
    price: {
      type: Number,
      default: null,
      min: [0, "Price cannot be negative"],
      // in PKR (or whatever currency the business uses)
      // this is the SOURCE price — gets copied into Appointment at booking time
      // changing this later does NOT affect historical appointments
    },
    isActive: {
      type: Boolean,
      default: true,
      // admin sets false to retire a service without deleting it
      // inactive services are hidden from the booking page
      // historical appointments that used this service are preserved
    },
  },
  {
    timestamps: true,
  },
);

// Compound index — most common query is:
// 'get all active services for businessId X'
// this index makes that instant regardless of collection size
serviceSchema.index({ businessId: 1, isActive: 1 });

// Instance method — returns formatted price string
// Usage: service.formattedPrice() => 'PKR 1,500' or 'Free'
serviceSchema.methods.formattedPrice = function () {
  if (!this.price || this.price === 0) return "Free";
  return `PKR ${this.price.toLocaleString()}`;
};

module.exports = mongoose.model("Service", serviceSchema);
