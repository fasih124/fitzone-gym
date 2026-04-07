const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Import all models
const User = require("../models/User");
const Staff = require("../models/Staff");
const Appointment = require("../models/Appointment");
const Business = require("../models/Business");
const Service = require("../models/Service");

const seedDatabase = async () => {
  try {
    // Step 1 — connect to DB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Step 2 — clear existing data so script is safe to run multiple times
    await User.deleteMany({});
    await Staff.deleteMany({});
    await Appointment.deleteMany({});
    await Business.deleteMany({});
    await Service.deleteMany({});
    console.log("Existing data cleared");

    // ============================================================
    // STEP 3 — CREATE BUSINESS FIRST (everything depends on this)
    // ============================================================
    const business = await Business.create({
      name: "FitZone Gym",
      email: "info@fitzonegym.com",
      phone: "0300-1234567",
      address: "Main Boulevard, Lahore",
      category: "gym",
      workingHours: {
        openTime: "08:00",
        closeTime: "20:00",
        workingDays: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
        ],
      },
      bookingRules: {
        minAdvanceHours: 1,
        maxAdvanceDays: 30,
        cancellationHours: 2,
      },
      notificationSettings: {
        sendEmailConfirmation: true,
        sendEmailReminder: true,
        reminderHoursBefore: 24,
      },
    });
    console.log(`Business created: ${business.name} | ID: ${business._id}`);

    // ============================================================
    // STEP 4 — CREATE USERS (all three roles, all need businessId)
    // ============================================================

    // Admin user — password hashed automatically by User model pre-save hook
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@demo.com",
      password: "Demo1234",
      role: "admin",
      phone: "0300-0000001",
      isVerified: true,
      businessId: business._id, // link to the business we just created
    });
    console.log(`Admin created: ${adminUser.email}`);

    // Staff user
    const staffUser = await User.create({
      name: "Ahmed Khan",
      email: "staff@demo.com",
      password: "Demo1234",
      role: "staff",
      phone: "0300-0000002",
      isVerified: true,
      businessId: business._id,
    });
    console.log(`Staff user created: ${staffUser.email}`);

    // Customer user
    const customerUser = await User.create({
      name: "Sara Ali",
      email: "customer@demo.com",
      password: "NewPassword123",
      role: "customer",
      phone: "0300-0000003",
      isVerified: true,
      businessId: business._id,
    });
    console.log(`Customer created: ${customerUser.email}`);

    // ============================================================
    // STEP 5 — CREATE SERVICES (needs businessId only)
    // ============================================================
    const service1 = await Service.create({
      businessId: business._id,
      name: "1hr Personal Training",
      description:
        "One-on-one personal training session with certified trainer",
      duration: 60,
      price: 2500,
      isActive: true,
    });

    const service2 = await Service.create({
      businessId: business._id,
      name: "30min Consultation",
      description: "Quick fitness assessment and goal setting session",
      duration: 30,
      price: 1500,
      isActive: true,
    });
    console.log("Services created: 1hr Personal Training, 30min Consultation");

    // ============================================================
    // STEP 6 — CREATE STAFF PROFILE (needs userId + businessId + serviceIds)
    // ============================================================
    const staffProfile = await Staff.create({
      userId: staffUser._id, // links to the staff User we created above
      businessId: business._id,
      bio: "Certified personal trainer with 5 years experience in strength and conditioning.",
      speciality: "Personal Trainer",
      services: [service1._id, service2._id], // this staff can perform both services
      availability: {
        monday: {
          isWorking: true,
          startTime: "09:00",
          endTime: "17:00",
          slotDuration: 60,
        },
        tuesday: {
          isWorking: true,
          startTime: "09:00",
          endTime: "17:00",
          slotDuration: 60,
        },
        wednesday: {
          isWorking: true,
          startTime: "09:00",
          endTime: "17:00",
          slotDuration: 60,
        },
        thursday: {
          isWorking: true,
          startTime: "09:00",
          endTime: "17:00",
          slotDuration: 60,
        },
        friday: {
          isWorking: true,
          startTime: "09:00",
          endTime: "14:00",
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
      blockedDates: [], // no blocked dates for now
      rating: 4.8,
      totalReviews: 24,
    });
    console.log(`Staff profile created for: ${staffUser.name}`);

    // ============================================================
    // STEP 7 — CREATE APPOINTMENTS (needs everything above)
    // ============================================================

    // Upcoming appointment — tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const appointment1 = await Appointment.create({
      customerId: customerUser._id, // Sara Ali
      staffId: staffProfile._id, // Ahmed Khan's staff profile
      businessId: business._id, // FitZone Gym
      serviceId: service1._id, // 1hr Personal Training
      date: tomorrow,
      startTime: "10:00",
      endTime: "11:00",
      status: "confirmed",
      reason: "Want to start strength training program",
      price: 2500, // snapshot from service1.price
      reminderSent: false,
    });
    console.log(`Appointment 1 created: Tomorrow at 10:00`);

    // Past completed appointment — 3 days ago
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 3);

    const appointment2 = await Appointment.create({
      customerId: customerUser._id,
      staffId: staffProfile._id,
      businessId: business._id,
      serviceId: service2._id, // 30min Consultation
      date: pastDate,
      startTime: "14:00",
      endTime: "14:30",
      status: "completed",
      reason: "Fitness assessment",
      notes: "Customer has good base fitness. Recommended 3x per week program.",
      price: 1500,
      reminderSent: true,
    });
    console.log(`Appointment 2 created: Past completed appointment`);

    // Cancelled appointment — 5 days ago
    const cancelDate = new Date();
    cancelDate.setDate(cancelDate.getDate() - 5);

    const appointment3 = await Appointment.create({
      customerId: customerUser._id,
      staffId: staffProfile._id,
      businessId: business._id,
      serviceId: service1._id,
      date: cancelDate,
      startTime: "11:00",
      endTime: "12:00",
      status: "cancelled",
      cancelledBy: "customer",
      cancelReason: "Schedule conflict",
      price: 2500,
      reminderSent: false,
    });
    console.log(`Appointment 3 created: Cancelled appointment`);

    // ============================================================
    // STEP 8 — SUMMARY
    // ============================================================
    console.log("\n========== SEED COMPLETE ==========");
    console.log(`Business ID  : ${business._id}`);
    console.log(`Admin ID     : ${adminUser._id}`);
    console.log(`Staff User ID: ${staffUser._id}`);
    console.log(`Staff Prof ID: ${staffProfile._id}`);
    console.log(`Customer ID  : ${customerUser._id}`);
    console.log(`Service 1 ID : ${service1._id}`);
    console.log(`Service 2 ID : ${service2._id}`);
    console.log("====================================");
    console.log("\nDemo Accounts:");
    console.log("admin@demo.com    / Demo1234  (role: admin)");
    console.log("staff@demo.com    / Demo1234  (role: staff)");
    console.log("customer@demo.com / Demo1234  (role: customer)");
    console.log("====================================\n");

    process.exit(0); // clean exit after seeding
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

seedDatabase();
