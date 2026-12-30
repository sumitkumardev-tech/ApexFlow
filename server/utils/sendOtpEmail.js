function sanitizeEnvSecret(value) {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "");
}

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

  const brevoKey = sanitizeEnvSecret(process.env.BREVO_API_KEY);
  const senderEmail = sanitizeEnvSecret(process.env.SMTP_EMAIL);

  if (!brevoKey || !senderEmail) {
    console.warn("[EMAIL SKIPPED] BREVO_API_KEY or SMTP_EMAIL is missing.");
    return { sent: false, reason: "missing_email_api_env" };
  }

  if (brevoKey.startsWith("xsmtpsib-")) {
    console.error(
      "[BREVO CONFIG ERROR] SMTP key detected instead of Brevo API v3 key (xkeysib-)."
    );
    return { sent: false, reason: "invalid_brevo_key_type" };
  }

  const subject = isReset
    ? `${otpCode} is your ApexFlow password reset code`
    : `${otpCode} is your ApexFlow verification code`;

  const heading = isReset ? "ApexFlow Password Reset" : "ApexFlow Verification";
  const bodyText = isReset
    ? `Hi ${userName}, enter this 6-digit code to verify your identity and set a new password:`
    : `Hi ${userName}, enter this 6-digit code to verify your email and complete signup:`;

  const htmlContent = `
    <div style="background:#04050c;color:#eef0f6;font-family:sans-serif;padding:28px;border-radius:16px;max-width:460px;margin:auto;border:1px solid rgba(255,255,255,0.14);">
      <h2 style="margin:0 0 8px;color:#22d3ee;">${heading}</h2>
      <p style="color:#b9becf;font-size:14px;margin:0 0 20px;">${bodyText}</p>
      <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(34,211,238,0.45);border-radius:12px;padding:16px;text-align:center;font-size:28px;font-weight:800;letter-spacing:8px;color:#ffffff;">
        ${otpCode}
      </div>
      <p style="color:#94a3b8;font-size:12px;margin:18px 0 0;">
        This code expires in 5 minutes. If you didn't request this, ignore this email.
      </p>
    </div>
  `;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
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

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error(`[BREVO FAILED] ${res.status}: ${errText}`);
      return { sent: false, reason: `brevo_${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    const reason =
      err?.name === "AbortError" ? "brevo_timeout" : err?.message || "unknown";
    console.error(`[EMAIL API ERROR] ${reason}`);
    return { sent: false, reason };
  } finally {
    clearTimeout(timer);
  }
}