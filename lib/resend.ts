import { Resend } from "resend";

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export function getEmailFrom() {
  return process.env.EMAIL_FROM || "Freelance Task Manager <onboarding@resend.dev>";
}
