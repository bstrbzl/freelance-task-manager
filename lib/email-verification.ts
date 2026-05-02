import crypto from "node:crypto";

export function generateEmailVerifyCode() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashEmailVerifyCode(code: string) {
  const pepper = process.env.JWT_SECRET || "dev-secret";
  return crypto.createHash("sha256").update(`${pepper}:${code}`).digest("hex");
}

export function getEmailVerifyExpiry() {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + 24);
  return expiry;
}

export function getEmailVerifyCodeExpiry() {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + 15);
  return expiry;
}
