const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true, // saves as lowercase — prevents duplicate emails like User@mail.com vs user@mail.com
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["customer", "staff", "admin"],
      required: [true, "Role is required"],
    },
    phone: {
      type: String,
      default: null,
    },
    avatar: {
      type: String, // Cloudinary URL — stored as string, not binary
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: false, // becomes true after email verification click
    },
    isActive: {
      type: Boolean,
      default: true, // when admin deactivates a user, set false — never hard delete
    },
    resetToken: {
      type: String,
      default: null, // temporary token for forgot password flow
    },
    resetExpires: {
      type: Date,
      default: null, // token expiry — checked before allowing password reset
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business", // every user belongs to one business
      default: null,
    },
  },
  {
    timestamps: true, // auto adds createdAt and updatedAt — never manage these manually
  },
);

// Runs automatically BEFORE every .save() call
// This is why you never hash passwords manually in controllers
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return; // only hash if password changed
  this.password = await bcrypt.hash(this.password, 12);
});

// Instance method — call this on any user document to check password
// Usage: const isMatch = await user.comparePassword(enteredPassword)
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
