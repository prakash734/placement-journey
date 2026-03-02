const nodemailer = require('nodemailer')

/**
 * Creates and returns a reusable Nodemailer transporter
 * using Gmail + App Password from environment variables.
 */
const createTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error('EMAIL_USER and EMAIL_PASS must be set in .env')
    }

    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS, // 16-digit Gmail App Password
        },
    })
}

/**
 * Builds the branded HTML email body for OTP.
 * @param {string} otp       - 6-digit OTP code
 * @param {string} fullName  - Recipient's full name
 * @returns {string}         - HTML string
 */
const buildOTPEmailHTML = (otp, fullName) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>OTP Verification — Placement Journey</title>
</head>
<body style="margin:0; padding:0; background:#f0f4f8; font-family:'Segoe UI', Arial, sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8; padding: 40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
          style="max-width:560px; width:100%; background:#ffffff; border-radius:16px;
                 overflow:hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0891b2 0%, #6366f1 100%);
                        padding: 32px 40px; text-align: center;">
              <div style="font-size: 36px; margin-bottom: 8px;">🚀</div>
              <h1 style="margin:0; color:#ffffff; font-size:24px;
                          font-weight:800; letter-spacing:-0.5px;">
                Placement Journey
              </h1>
              <p style="margin:6px 0 0; color:rgba(255,255,255,0.75);
                          font-size:13px; letter-spacing:0.5px;">
                Level Up Your Career
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 36px 40px;">
              <p style="margin:0 0 8px; color:#1e293b; font-size:16px; font-weight:600;">
                Hello, ${fullName} 👋
              </p>
              <p style="margin:0 0 24px; color:#64748b; font-size:14px; line-height:1.7;">
                We received a request to reset your <strong>Placement Journey</strong> account password.
                Use the OTP below to continue. This code is valid for
                <strong style="color:#0891b2;">5 minutes</strong>.
              </p>

              <!-- OTP Box -->
              <div style="background: linear-gradient(135deg, #f0f9ff, #ede9fe);
                          border: 2px dashed #0891b2; border-radius: 12px;
                          padding: 28px; text-align: center; margin: 0 0 28px;">
                <p style="margin: 0 0 6px; font-size: 12px; font-weight: 600;
                            color: #64748b; letter-spacing: 2px; text-transform: uppercase;">
                  Your One-Time Password
                </p>
                <span style="font-size: 42px; font-weight: 900; letter-spacing: 14px;
                              color: #0891b2; font-family: 'Courier New', monospace;">
                  ${otp}
                </span>
              </div>

              <!-- Warning -->
              <div style="background: #fff7ed; border-left: 4px solid #f97316;
                          border-radius: 8px; padding: 14px 16px; margin-bottom: 24px;">
                <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.6;">
                  ⚠️ <strong>Do not share this OTP</strong> with anyone.
                  Placement Journey will never ask for your OTP.
                  If you did not request this, please ignore this email.
                </p>
              </div>

              <p style="margin: 0; color: #94a3b8; font-size: 12px; line-height: 1.7;">
                This OTP will expire automatically after 5 minutes.
                If expired, please request a new one from the login page.
              </p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding: 0 40px;">
              <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 0;" />
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 40px; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8; line-height: 1.8;">
                © 2026 <strong>Placement Journey</strong> · All rights reserved<br/>
                You're receiving this email because a password reset was requested for your account.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
`

/**
 * Sends a 6-digit OTP email to the given address.
 *
 * @param {string} email    - Recipient email address
 * @param {string} otp      - 6-digit OTP code to send
 * @param {string} fullName - Recipient's full name (for personalisation)
 * @returns {Promise<void>}
 */
const sendOTP = async (email, otp, fullName = 'Student') => {
    try {
        const transporter = createTransporter()

        const mailOptions = {
            from: `"Placement Journey 🚀" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: '🔐 Your OTP for Password Reset — Placement Journey',
            // Plain-text fallback for email clients that don't render HTML
            text: `
Hello ${fullName},

Your OTP for password reset on Placement Journey is:

  ${otp}

This OTP is valid for 5 minutes.
Do NOT share this code with anyone.

If you did not request this, please ignore this email.

– Placement Journey Team
      `.trim(),
            html: buildOTPEmailHTML(otp, fullName),
        }

        const info = await transporter.sendMail(mailOptions)

        console.log(`✅ OTP email sent to ${email} | Message ID: ${info.messageId}`)
    } catch (error) {
        console.error(`❌ Failed to send OTP email to ${email}:`, error.message)
        // Re-throw so the controller can return a proper error response
        throw new Error('Failed to send OTP email. Please try again later.')
    }
}

module.exports = { sendOTP }
