const nodemailer = require("nodemailer");

let transporter;
let triedSetup = false;

function getTransporter() {
  if (triedSetup) return transporter;
  triedSetup = true;
  if (!process.env.SMTP_HOST) {
    transporter = null;
    return null;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return transporter;
}

async function sendOtpEmail(to, code, purpose) {
  const subject =
    purpose === "reset"
      ? "Your WTF Dashboard password reset code"
      : "Verify your WTF Dashboard email";
  const text = `Your code is ${code}. It expires in 10 minutes. If you didn't request this, you can ignore this email.`;

  const transport = getTransporter();
  if (!transport) {
    console.log(`[DEV OTP] No SMTP configured. Code for ${to} (${purpose}): ${code}`);
    return { delivered: false };
  }

  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });
  return { delivered: true };
}

module.exports = { sendOtpEmail };
