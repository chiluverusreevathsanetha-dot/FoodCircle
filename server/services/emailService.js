const nodemailer = require('nodemailer')
const ApiError = require('../utils/ApiError')

const REQUIRED_SMTP_ENV_VARS = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'EMAIL_FROM',
]

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Reads SMTP configuration strictly from environment variables without hardcoded secrets.
 */
function getSmtpConfig() {
  const host = typeof process.env.SMTP_HOST === 'string' ? process.env.SMTP_HOST.trim() : ''
  const rawPort = typeof process.env.SMTP_PORT === 'string' ? process.env.SMTP_PORT.trim() : ''
  const user = typeof process.env.SMTP_USER === 'string' ? process.env.SMTP_USER.trim() : ''
  const pass = typeof process.env.SMTP_PASS === 'string' ? process.env.SMTP_PASS.trim() : ''
  const from = typeof process.env.EMAIL_FROM === 'string' ? process.env.EMAIL_FROM.trim() : ''

  const missingVars = REQUIRED_SMTP_ENV_VARS.filter((name) => {
    const val = process.env[name]
    return typeof val !== 'string' || !val.trim()
  })

  if (missingVars.length > 0) {
    return {
      configured: false,
      anyConfigured: missingVars.length < REQUIRED_SMTP_ENV_VARS.length,
      missingVars,
    }
  }

  const port = Number.parseInt(rawPort, 10)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ApiError(500, 'Invalid SMTP_PORT configuration in server environment.')
  }

  return {
    configured: true,
    anyConfigured: true,
    missingVars: [],
    host,
    port,
    secure: port === 465,
    user,
    pass,
    from,
  }
}

/**
 * Creates a Nodemailer SMTP transporter from environment configuration.
 */
function createSmtpTransporter(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  })
}

/**
 * Computes remaining whole minutes until token expiry.
 */
function calculateExpiryMinutes(expiresAt) {
  return Math.max(
    1,
    Math.round((new Date(expiresAt).getTime() - Date.now()) / (60 * 1000)),
  )
}

/**
 * Resolves the frontend base URL for email verification links.
 */
function getClientBaseUrl() {
  return (
    typeof process.env.CLIENT_URL === 'string' && process.env.CLIENT_URL.trim()
      ? process.env.CLIENT_URL.trim()
      : 'http://localhost:5173'
  ).replace(/\/+$/, '')
}

/**
 * Builds the password reset URL using FRONTEND_RESET_URL (with CLIENT_URL fallback).
 */
function buildPasswordResetUrl(resetToken) {
  const configuredResetUrl =
    typeof process.env.FRONTEND_RESET_URL === 'string'
      ? process.env.FRONTEND_RESET_URL.trim()
      : ''
  const baseResetUrl = configuredResetUrl || `${getClientBaseUrl()}/reset-password`

  try {
    const parsedUrl = new URL(baseResetUrl)
    parsedUrl.searchParams.set('token', resetToken)
    return parsedUrl.toString()
  } catch {
    throw new ApiError(500, 'Invalid FRONTEND_RESET_URL configuration on the server.')
  }
}

/**
 * Renders a consistent FoodCircle action email layout in HTML.
 */
function renderActionEmailHtml({
  heading,
  recipientName,
  introParagraph,
  instructionParagraph,
  actionUrl,
  actionLabel,
  tokenLabel,
  rawToken,
  footerNote,
}) {
  return `
    <div style="font-family: Arial, sans-serif; color: #18352A; line-height: 1.6; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #14532D; margin-bottom: 12px;">${escapeHtml(heading)}</h2>
      <p>Hello ${escapeHtml(recipientName)},</p>
      <p>${introParagraph}</p>
      <p>${instructionParagraph}</p>
      <p style="margin: 24px 0;">
        <a
          href="${escapeHtml(actionUrl)}"
          style="display: inline-block; background-color: #15803D; color: #FFFFFF; text-decoration: none; padding: 12px 22px; border-radius: 6px; font-weight: bold;"
        >
          ${escapeHtml(actionLabel)}
        </a>
      </p>
      <p style="font-size: 13px; color: #3f5a4f;">${escapeHtml(tokenLabel)}</p>
      <p style="font-size: 13px; background-color: #FFFDF2; border: 1px solid #d7e6cf; padding: 10px 12px; border-radius: 6px; word-break: break-all;">
        <code>${escapeHtml(rawToken)}</code>
      </p>
      <p style="font-size: 12px; color: #5c7369;">${escapeHtml(footerNote)}</p>
    </div>
  `
}

/**
 * Dispatches an email using Nodemailer and .env SMTP settings.
 */
async function dispatchEmail({ to, subject, text, html, purpose }) {
  const config = getSmtpConfig()

  if (!config.configured) {
    if (process.env.NODE_ENV === 'production' || config.anyConfigured) {
      throw new ApiError(
        500,
        `Email service configuration is incomplete. Missing: ${config.missingVars.join(', ')}.`,
      )
    }

    console.warn(
      `SMTP settings are not configured in server/.env; skipping ${purpose} delivery in development.`,
    )
    return {
      delivered: false,
      skipped: true,
    }
  }

  const transporter = createSmtpTransporter(config)
  const info = await transporter.sendMail({
    from: config.from,
    to,
    subject,
    text,
    html,
  })

  return {
    delivered: true,
    skipped: false,
    messageId: info.messageId,
  }
}

/**
 * Sends a FoodCircle email verification message using Nodemailer and .env SMTP settings.
 */
async function sendVerificationEmail({ to, fullName, verificationToken, expiresAt }) {
  const verificationUrl = `${getClientBaseUrl()}/verify-email?token=${encodeURIComponent(verificationToken)}`
  const expiryMinutes = calculateExpiryMinutes(expiresAt)
  const recipientName = fullName?.trim() || 'Community Member'

  const textBody = [
    `Hello ${recipientName},`,
    '',
    'Thank you for registering with FoodCircle — our community food donation and rescue network.',
    `Please verify your email address within ${expiryMinutes} minutes using the link or token below:`,
    '',
    `Verification Link: ${verificationUrl}`,
    `Verification Token: ${verificationToken}`,
    '',
    'If you did not create a FoodCircle account, you can safely ignore this message.',
  ].join('\n')

  const htmlBody = renderActionEmailHtml({
    heading: 'Verify Your FoodCircle Email',
    recipientName,
    introParagraph:
      'Thank you for joining <strong>FoodCircle</strong>, our community food donation and rescue network.',
    instructionParagraph: `Please verify your email address within <strong>${expiryMinutes} minutes</strong> using the button below:`,
    actionUrl: verificationUrl,
    actionLabel: 'Verify Email Address',
    tokenLabel: 'Or copy and submit this verification token:',
    rawToken: verificationToken,
    footerNote:
      'If you did not register for FoodCircle, you can safely ignore this email.',
  })

  return dispatchEmail({
    to,
    subject: 'Verify your FoodCircle email address',
    text: textBody,
    html: htmlBody,
    purpose: 'verification email',
  })
}

/**
 * Sends a FoodCircle password reset email containing a secure time-limited reset link.
 */
async function sendPasswordResetEmail({ to, fullName, resetToken, expiresAt }) {
  const resetUrl = buildPasswordResetUrl(resetToken)
  const expiryMinutes = calculateExpiryMinutes(expiresAt)
  const recipientName = fullName?.trim() || 'Community Member'

  const textBody = [
    `Hello ${recipientName},`,
    '',
    'We received a request to reset the password for your FoodCircle account.',
    `Use the link below within ${expiryMinutes} minutes to choose a new password:`,
    '',
    `Reset Password Link: ${resetUrl}`,
    '',
    'If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.',
  ].join('\n')

  const htmlBody = renderActionEmailHtml({
    heading: 'Reset Your FoodCircle Password',
    recipientName,
    introParagraph:
      'We received a request to reset the password for your <strong>FoodCircle</strong> account.',
    instructionParagraph: `Click the button below within <strong>${expiryMinutes} minutes</strong> to choose a new password:`,
    actionUrl: resetUrl,
    actionLabel: 'Reset Password',
    tokenLabel: 'If the button does not work, copy and open this link or reset token:',
    rawToken: resetUrl,
    footerNote:
      'If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.',
  })

  return dispatchEmail({
    to,
    subject: 'Reset your FoodCircle password',
    text: textBody,
    html: htmlBody,
    purpose: 'password reset email',
  })
}

module.exports = {
  getSmtpConfig,
  sendVerificationEmail,
  sendPasswordResetEmail,
}
