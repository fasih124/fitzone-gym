const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Call this once on startup to confirm credentials work
const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("Email transporter ready");
  } catch (error) {
    console.log("Email transporter failed — check .env email settings");
    // Not a fatal error — server still runs without email
  }
};

module.exports = { transporter, verifyEmailConnection };
