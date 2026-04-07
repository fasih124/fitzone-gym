const cron = require("node-cron");
const Appointment = require("../models/Appointment");
const Business = require("../models/Business");
const { sendReminderEmail } = require("./emailService");

// ─────────────────────────────────────────────
// CRON SCHEDULE FORMAT
//
// node-cron uses this pattern:
//
//  ┌──── second (optional)
//  │ ┌──── minute
//  │ │ ┌──── hour
//  │ │ │ ┌──── day of month
//  │ │ │ │ ┌──── month
//  │ │ │ │ │ ┌──── day of week
//  │ │ │ │ │ │
//  * * * * * *
//
// '0 * * * *'    = at minute 0 of every hour (production)
// '* * * * *'    = every minute (for testing)
// '0 9 * * *'    = every day at 9:00am
// '0 9 * * 1'    = every Monday at 9:00am
// ─────────────────────────────────────────────

// Change this to '0 * * * *' for production
// Keep as '* * * * *' during development so you can test without waiting an hour
const CRON_SCHEDULE = "0 * * * *"; // every minute — DEVELOPMENT ONLY

let jobRunCount = 0; // track how many times the job has run

const startReminderJob = () => {
  console.log("Reminder cron job started — schedule:", CRON_SCHEDULE);

  cron.schedule(CRON_SCHEDULE, async () => {
    jobRunCount++;
    console.log(
      `\n[Cron Job #${jobRunCount}] Running at ${new Date().toLocaleTimeString()}`,
    );

    try {
      // ─────────────────────────────────────────
      // STEP 1 — Calculate the time window
      //
      // We look for appointments happening in the
      // next 24 to 25 hours from right now
      //
      // Why a window instead of exact time?
      // The cron runs every hour (or every minute in dev)
      // The window ensures we catch appointments even if
      // the job runs slightly early or slightly late
      // ─────────────────────────────────────────
      const now = new Date();
      const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const in25Hours = new Date(now.getTime() + 25 * 60 * 60 * 1000);

      console.log(`[Cron] Looking for appointments between:`);
      console.log(`       ${in24Hours.toLocaleString()}`);
      console.log(`       ${in25Hours.toLocaleString()}`);

      // ─────────────────────────────────────────
      // STEP 2 — Query appointments needing reminders
      //
      // Three conditions ALL must be true:
      // 1. date falls in the 24-25 hour window
      // 2. status is confirmed (not cancelled/completed)
      // 3. reminderSent is false (not already reminded)
      // ─────────────────────────────────────────
      const appointments = await Appointment.find({
        date: { $gte: in24Hours, $lte: in25Hours },
        status: "confirmed",
        reminderSent: false,
      })
        .populate("customerId", "name email") // need customer name + email
        .populate("staffId", "speciality") // need trainer name for email
        .populate("serviceId", "name"); // need service name for email

      console.log(
        `[Cron] Found ${appointments.length} appointment(s) needing reminders`,
      );

      if (appointments.length === 0) {
        console.log("[Cron] Nothing to do — sleeping until next run\n");
        return;
      }

      // ─────────────────────────────────────────
      // STEP 3 — Process each appointment
      //
      // For each one:
      // a. Send the reminder email
      // b. Mark reminderSent: true IMMEDIATELY after
      //
      // The order matters:
      // Mark AFTER sending — if email fails, we try again next hour
      // Mark BEFORE only if you want to guarantee exactly one attempt
      // ─────────────────────────────────────────
      let successCount = 0;
      let failCount = 0;

      for (const appt of appointments) {
        try {
          // Check if business has reminders enabled
          // Different businesses may have different settings
          const business = await Business.findById(appt.businessId);
          if (!business?.notificationSettings?.sendEmailReminder) {
            console.log(
              `[Cron] Reminders disabled for business — skipping appt ${appt._id}`,
            );
            // Still mark as sent so we don't check this one every hour
            await Appointment.findByIdAndUpdate(appt._id, {
              reminderSent: true,
            });
            continue;
          }

          // Send the reminder email
          console.log(`[Cron] Sending reminder to: ${appt.customerId?.email}`);
          await sendReminderEmail(appt);

          // Mark as sent — CRITICAL
          // This prevents duplicate emails on the next cron run
          // Once this is true, this appointment NEVER appears in the query again
          await Appointment.findByIdAndUpdate(appt._id, { reminderSent: true });

          successCount++;
          console.log(
            `[Cron] ✓ Reminder sent and marked for appointment ${appt._id}`,
          );
        } catch (apptError) {
          // One appointment failing should NOT stop the others
          // Log the error and continue to next appointment
          failCount++;
          console.error(
            `[Cron] ✗ Failed for appointment ${appt._id}: ${apptError.message}`,
          );
          // Note: reminderSent stays FALSE — next hour the job will try again
        }
      }

      console.log(`[Cron] Done — ${successCount} sent, ${failCount} failed\n`);
    } catch (error) {
      // This catches errors in the query itself (DB connection issues etc)
      console.error("[Cron] Job failed entirely:", error.message);
    }
  });
};

module.exports = { startReminderJob };
