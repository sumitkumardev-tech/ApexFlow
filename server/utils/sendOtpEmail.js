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

  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.SMTP_EMAIL?.trim();

  if (!brevoKey || !senderEmail) {
    console.warn("[EMAIL SKIPPED] BREVO_API_KEY or SMTP_EMAIL is missing.");
    return { sent: false, reason: "missing_email_api_env" };
  }

  const subject = isReset
    ? `${otpCode} is your ApexFlow password reset code`
    : `${otpCode} is your ApexFlow verification code`;

  const heading = isReset ? "ApexFlow Password Reset" : "ApexFlow Verification";
  const bodyText = isReset
    ? `Hi ${userName}, enter this 6-digit code to verify your identity and set a new password:`
    : `Hi ${userName}, enter this 6-digit code to verify your email and complete signup:`;

  const htmlContent = `
    <div style="background:#06070B;color:#ffffff;font-family:sans-serif;padding:28px;border-radius:16px;max-width:460px;margin:auto;border:1px solid #1f2433;">
      <h2 style="margin:0 0 8px;color:#22d3ee;">${heading}</h2>
      <p style="color:#a1a1aa;font-size:14px;margin:0 0 20px;">${bodyText}</p>
      <div style="background:#0f121d;border:1px solid #22d3ee55;border-radius:12px;padding:16px;text-align:center;font-size:28px;font-weight:800;letter-spacing:8px;color:#ffffff;">
        ${otpCode}
      </div>
      <p style="color:#71717a;font-size:12px;margin:18px 0 0;">
        This code expires in 5 minutes. If you didn't request this, ignore this email.
      </p>
    </div>
  `;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      signal: controller.signal,
      headers: {
        accept: "application/json",
        "api-key": brevoKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "ApexFlow Security", email: senderEmail },
        to: [{ email: toEmail, name: userName }],
        subject,
        htmlContent,
      }),
    });

    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text();
      console.error(`[BREVO FAILED] ${res.status}: ${errText}`);
      return { sent: false, reason: `brevo_${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error(`[EMAIL API ERROR] ${err.message}`);
    return { sent: false, reason: err.message };
  }
}