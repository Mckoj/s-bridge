const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const JWT_SECRET = process.env.JWT_SECRET || 'internship_management_super_secret_key_12345';

// Hash a password
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// Compare passwords
async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Generate JWT token
function generateToken(userId, role) {
  return jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: '7d' });
}

// Transporter for nodemailer (fallback to console in development)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
  port: process.env.EMAIL_PORT || 587,
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
  },
});

async function sendEmail({ to, subject, html, text }) {
  // If SMTP configs are not provided, print to log (mocking success)
  if (!process.env.EMAIL_USER) {
    console.log('--- MOCK EMAIL SENT ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text || html}`);
    console.log('-----------------------');
    return { mock: true, messageId: 'mock-id-' + Math.random() };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"S-Bridge" <noreply@s-bridge.com>',
      to,
      subject,
      text,
      html,
    });
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    // Return mock success in development even on error
    if (process.env.NODE_ENV === 'development') {
      return { error, mock: true };
    }
    throw error;
  }
}

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  sendEmail,
};
