import { getResendClient, getEmailFrom } from "@/lib/resend";

export async function sendVerificationCodeEmail(to: string, code: string) {
  const resend = getResendClient();
  if (!resend) {
    console.log(`[email-verification] RESEND_API_KEY is not set. Code for ${to}: ${code}`);
    return { sent: false };
  }

  const result = await resend.emails.send({
    from: getEmailFrom(),
    to,
    subject: "Your verification code — Freelance Task Manager",
    text: `Your verification code is: ${code}\n\nThis code expires in 15 minutes.`,
    html: `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;">
        <h2>Email verification code</h2>
        <p>Enter this code to verify your email (expires in 15 minutes):</p>
        <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; background: #0f172a; color: #fff; padding: 12px 16px; border-radius: 14px; display: inline-block;">
          ${code}
        </div>
      </div>
    `
  });

  console.log("[resend] verification code email result:", result);
  return { sent: true };
}
