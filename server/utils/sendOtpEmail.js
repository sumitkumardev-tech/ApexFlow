import nodemailer from "nodemailer";

export async function sendOtpEmail(
  toEmail,
  otpCode,
  userName = "User",
  purpose = "signup"
) {
  const isReset = purpose === "reset";

  console.log(
    `\n[OTP GENERATED - ${purpose.toUpperCase()}] To: ${toEmail} | Code: ${otpCode}\n`
  );

  const smtpEmail = process.env.SMTP_EMAIL?.trim();
  const smtpPass = process.env.SMTP_APP_PASS?.replace(/\s+/g, "");

  if (!smtpEmail || !smtpPass) {
    console.warn("[SMTP SKIPPED] SMTP_EMAIL or SMTP_APP_PASS is missing.");
    return { sent: false, reason: "missing_smtp_env" };
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: smtpEmail,
      pass: smtpPass,
    },
  });

  const subject = isReset
    ? `${otpCode} is your ApexFlow password reset code`
    : `${otpCode} is your ApexFlow verification code`;

  const heading = isReset ? "ApexFlow Password Reset" : "ApexFlow Verification";
  const bodyText = isReset
    ? `Hi ${userName}, enter this 6-digit code to verify your identity and set a new password:`
    : `Hi ${userName}, enter this 6-digit code to verify your email and complete signup:`;

  try {
    await transporter.sendMail({
      from: `"ApexFlow Security" <${smtpEmail}>`,
      to: toEmail,
      subject,
      html: `
        <div style="background:#06070B;color:#ffffff;font-family:sans-serif;padding:28px;border-radius:16px;max-width:460px;margin:auto;border:1px solid #1f2433;">
          <h2 style="margin:0 0 8px;color:#22d3ee;">${heading}</h2>
          <p style="color:#a1a1aa;font-size:14px;margin:0 0 20px;">
            ${bodyText}
          </p>
          <div style="background:#0f121d;border:1px solid #22d3ee55;border-radius:12px;padding:16px;text-align:center;font-size:28px;font-weight:800;letter-spacing:8px;color:#ffffff;">
            ${otpCode}
          </div>
          <p style="color:#71717a;font-size:12px;margin:18px 0 0;">
            This code expires in 5 minutes. If you didn't request this, ignore this email.
          </p>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error(
      `[SMTP FAILED - ${purpose.toUpperCase()}] To: ${toEmail} -> ${err.message}`
    );
    return { sent: false, reason: err.message };
  }
}