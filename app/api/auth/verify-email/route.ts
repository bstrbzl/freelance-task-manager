import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashEmailVerifyCode } from "@/lib/email-verification";
import { setAuthCookie } from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  // Token-based verification is disabled; we verify only via email + 6-digit code.
  return NextResponse.redirect(new URL("/verify-email", url));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();

    if (!email || !code) {
      return NextResponse.json({ message: "Email and code are required." }, { status: 400 });
    }

    const now = new Date();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ message: "Email not found." }, { status: 400 });
    }

    if (user.emailVerifiedAt) {
      return NextResponse.json({ message: "Email already verified." });
    }

    if (!user.emailVerifyCodeHash || !user.emailVerifyCodeExpiry || user.emailVerifyCodeExpiry <= now) {
      return NextResponse.json({ message: "Verification code expired. Register again." }, { status: 400 });
    }

    if (user.emailVerifyCodeAttempts >= 5) {
      return NextResponse.json({ message: "Too many attempts. Register again." }, { status: 429 });
    }

    if (hashEmailVerifyCode(code) !== user.emailVerifyCodeHash) {
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerifyCodeAttempts: { increment: 1 } }
      });
      return NextResponse.json({ message: "Invalid verification code." }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerifiedAt: new Date(),
        emailVerifyCodeHash: null,
        emailVerifyCodeExpiry: null,
        emailVerifyCodeAttempts: 0
      }
    });

    await setAuthCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

    return NextResponse.json({ message: "Email verified successfully." });
  } catch {
    return NextResponse.json({ message: "Server error." }, { status: 500 });
  }
}
