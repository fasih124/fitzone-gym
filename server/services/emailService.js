const { transporter } = require("../config/email");

// ─────────────────────────────────────────────
// BASE SENDER — used internally by all functions below
// ─────────────────────────────────────────────
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`Email sent: "${subject}" → ${to}`);
  } catch (error) {
    // Log but never throw — a failed email should never crash the server
    console.error(
      `Email failed: "${subject}" → ${to} | Error: ${error.message}`,
    );
  }
};

// ─────────────────────────────────────────────
// SHARED HTML HELPERS
// Keeps all emails visually consistent
// ─────────────────────────────────────────────
const emailWrapper = (content) => `
  <div style="
    font-family: Arial, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    overflow: hidden;
  ">
    <!-- Header -->
    <div style="background: #1565C0; padding: 24px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 22px;">FitZone Gym</h1>
      <p style="color: #90CAF9; margin: 4px 0 0 0; font-size: 14px;">
        Your Fitness Journey Starts Here
      </p>
    </div>

    <!-- Content -->
    <div style="padding: 32px;">
      ${content}
    </div>

    <!-- Footer -->
    <div style="
      background: #f5f5f5;
      padding: 16px;
      text-align: center;
      border-top: 1px solid #e0e0e0;
    ">
      <p style="color: #9e9e9e; font-size: 12px; margin: 0;">
        FitZone Gym | Main Boulevard, Lahore | 0300-1234567
      </p>
      <p style="color: #9e9e9e; font-size: 12px; margin: 4px 0 0 0;">
        This is an automated email — please do not reply
      </p>
    </div>
  </div>
`;

const appointmentTable = (appt) => `
  <table style="
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
    font-size: 14px;
  ">
    <tr style="background: #f5f5f5;">
      <td style="padding: 12px; font-weight: bold; width: 40%; border: 1px solid #e0e0e0;">
        Date
      </td>
      <td style="padding: 12px; border: 1px solid #e0e0e0;">
        ${new Date(appt.date).toDateString()}
      </td>
    </tr>
    <tr>
      <td style="padding: 12px; font-weight: bold; border: 1px solid #e0e0e0;">
        Time
      </td>
      <td style="padding: 12px; border: 1px solid #e0e0e0;">
        ${appt.startTime} — ${appt.endTime}
      </td>
    </tr>
    <tr style="background: #f5f5f5;">
      <td style="padding: 12px; font-weight: bold; border: 1px solid #e0e0e0;">
        Trainer
      </td>
      <td style="padding: 12px; border: 1px solid #e0e0e0;">
        ${appt.staffId?.speciality || "Your Trainer"}
      </td>
    </tr>
    ${
      appt.serviceId
        ? `
    <tr>
      <td style="padding: 12px; font-weight: bold; border: 1px solid #e0e0e0;">
        Service
      </td>
      <td style="padding: 12px; border: 1px solid #e0e0e0;">
        ${appt.serviceId?.name || ""}
      </td>
    </tr>`
        : ""
    }
    ${
      appt.price
        ? `
    <tr style="background: #f5f5f5;">
      <td style="padding: 12px; font-weight: bold; border: 1px solid #e0e0e0;">
        Price
      </td>
      <td style="padding: 12px; border: 1px solid #e0e0e0;">
        PKR ${appt.price.toLocaleString()}
      </td>
    </tr>`
        : ""
    }
  </table>
`;

// ─────────────────────────────────────────────
// EMAIL 1 — BOOKING CONFIRMATION
// Called by appointment controller after successful booking
// ─────────────────────────────────────────────
const sendConfirmationEmail = async (
  appointment,
  customerName,
  customerEmail,
) => {
  const content = `
    <h2 style="color: #1565C0; margin-top: 0;">Booking Confirmed!</h2>
    <p>Hi <strong>${customerName}</strong>,</p>
    <p>Your appointment has been confirmed. Here are the details:</p>
    ${appointmentTable(appointment)}
    <div style="
      background: #E3F2FD;
      border-left: 4px solid #1565C0;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    ">
      <p style="margin: 0; font-size: 14px; color: #1565C0;">
        <strong>Need to cancel?</strong> Please cancel at least 2 hours before 
        your appointment through the booking portal.
      </p>
    </div>
    <p style="color: #666; font-size: 14px;">
      You will receive a reminder email 24 hours before your appointment.
    </p>
  `;

  await sendEmail(
    customerEmail,
    "✅ Booking Confirmed — FitZone Gym",
    emailWrapper(content),
  );
};

// ─────────────────────────────────────────────
// EMAIL 2 — 24-HOUR REMINDER
// Called by the cron job — not by any controller
// ─────────────────────────────────────────────
const sendReminderEmail = async (appointment) => {
  // appointment comes pre-populated from the cron job query
  // appointment.customerId = { name, email }
  // appointment.staffId    = { speciality }
  // appointment.serviceId  = { name }

  const customerName = appointment.customerId?.name || "Customer";
  const customerEmail = appointment.customerId?.email;

  if (!customerEmail) {
    console.log(
      `Reminder skipped — no email for appointment ${appointment._id}`,
    );
    return;
  }

  const content = `
    <h2 style="color: #E65100; margin-top: 0;">
      ⏰ Reminder: Appointment Tomorrow
    </h2>
    <p>Hi <strong>${customerName}</strong>,</p>
    <p>This is a friendly reminder that you have an appointment tomorrow:</p>
    ${appointmentTable(appointment)}
    <div style="
      background: #FFF3E0;
      border-left: 4px solid #E65100;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    ">
      <p style="margin: 0; font-size: 14px; color: #E65100;">
        <strong>Please arrive 5 minutes early.</strong>
        If you need to cancel, please do so as soon as possible.
      </p>
    </div>
    <p style="color: #666; font-size: 14px;">
      See you tomorrow! 💪
    </p>
  `;

  await sendEmail(
    customerEmail,
    "⏰ Appointment Reminder — Tomorrow at " + appointment.startTime,
    emailWrapper(content),
  );
};

// ─────────────────────────────────────────────
// EMAIL 3 — CANCELLATION NOTICE
// Called by appointment controller when booking is cancelled
// ─────────────────────────────────────────────
const sendCancellationEmail = async (
  appointment,
  customerName,
  customerEmail,
  reason,
) => {
  const content = `
    <h2 style="color: #c62828; margin-top: 0;">Appointment Cancelled</h2>
    <p>Hi <strong>${customerName}</strong>,</p>
    <p>Your appointment has been cancelled.</p>
    ${appointmentTable(appointment)}
    ${
      reason
        ? `
    <p style="color: #666;">
      <strong>Reason:</strong> ${reason}
    </p>`
        : ""
    }
    <p>
      You can book a new appointment anytime through our booking portal.
    </p>
  `;

  await sendEmail(
    customerEmail,
    "❌ Appointment Cancelled — FitZone Gym",
    emailWrapper(content),
  );
};

// ─────────────────────────────────────────────
// EMAIL 4 — WELCOME EMAIL
// Called by auth controller after registration
// ─────────────────────────────────────────────
const sendWelcomeEmail = async (name, email, role) => {
  const roleMessage = {
    customer: "You can now browse our trainers and book sessions online.",
    staff: "Your trainer account is ready. Log in to manage your schedule.",
    admin: "Your admin account is ready. Log in to manage your business.",
  };

  const content = `
    <h2 style="color: #1565C0; margin-top: 0;">Welcome to FitZone Gym!</h2>
    <p>Hi <strong>${name}</strong>,</p>
    <p>Your account has been created successfully.</p>
    <div style="
      background: #E8F5E9;
      border-left: 4px solid #2E7D32;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    ">
      <p style="margin: 0; color: #2E7D32;">
        ${roleMessage[role] || "Welcome aboard!"}
      </p>
    </div>
    <p style="color: #666; font-size: 14px;">
      If you did not create this account, please contact us immediately.
    </p>
  `;

  await sendEmail(email, "👋 Welcome to FitZone Gym", emailWrapper(content));
};

// ─────────────────────────────────────────────
// EMAIL 5 — PASSWORD RESET REQUEST
// Called by auth controller — forgotPassword
// ─────────────────────────────────────────────
const sendPasswordResetEmail = async (email, resetUrl) => {
  const content = `
    <h2 style="color: #1565C0; margin-top: 0;">Password Reset Request</h2>
    <p>You requested a password reset for your FitZone Gym account.</p>
    <p>Click the button below to reset your password. 
       This link expires in <strong>1 hour</strong>.
    </p>
    <div style="text-align: center; margin: 32px 0;">
      <a href="${resetUrl}" style="
        background: #1565C0;
        color: white;
        padding: 14px 32px;
        text-decoration: none;
        border-radius: 6px;
        font-size: 16px;
        display: inline-block;
      ">
        Reset My Password
      </a>
    </div>
    <p style="color: #666; font-size: 13px;">
      If you did not request this, you can safely ignore this email.
      Your password will not change.
    </p>
    <p style="color: #666; font-size: 13px;">
      Or copy this link into your browser:<br/>
      <span style="color: #1565C0;">${resetUrl}</span>
    </p>
  `;

  await sendEmail(
    email,
    "🔐 Password Reset — FitZone Gym",
    emailWrapper(content),
  );
};

// ─────────────────────────────────────────────
// EMAIL 6 — PASSWORD CHANGED CONFIRMATION
// Called by auth controller — resetPassword
// ─────────────────────────────────────────────
const sendPasswordChangedEmail = async (email) => {
  const content = `
    <h2 style="color: #2E7D32; margin-top: 0;">Password Changed Successfully</h2>
    <p>Your FitZone Gym account password was just changed.</p>
    <div style="
      background: #FFEBEE;
      border-left: 4px solid #c62828;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    ">
      <p style="margin: 0; color: #c62828; font-size: 14px;">
        <strong>Was this not you?</strong> Contact us immediately at 
        info@fitzonegym.com or call 0300-1234567.
      </p>
    </div>
    <p style="color: #666; font-size: 14px;">
      You can now log in with your new password.
    </p>
  `;

  await sendEmail(
    email,
    "✅ Password Changed — FitZone Gym",
    emailWrapper(content),
  );
};

module.exports = {
  sendConfirmationEmail,
  sendReminderEmail,
  sendCancellationEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail, // ← add
  sendPasswordChangedEmail, // ← add
};
