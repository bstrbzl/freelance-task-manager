import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  generateEmailVerifyCode,
  getEmailVerifyCodeExpiry,
  hashEmailVerifyCode
} from "@/lib/email-verification";
import { sendVerificationCodeEmail } from "@/lib/send-verification-email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { message: "Name, valid email and password with 8+ characters are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return NextResponse.json({ message: "Email is already registered." }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);

    const code = generateEmailVerifyCode();
    const emailVerifyCodeHash = hashEmailVerifyCode(code);
    const emailVerifyCodeExpiry = getEmailVerifyCodeExpiry();

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        emailVerifyCodeHash,
        emailVerifyCodeExpiry,
        emailVerifyCodeAttempts: 0
      }
    });
    await sendVerificationCodeEmail(email, code);

    return NextResponse.json({
      message: "Registration successful. Enter the 6-digit code from your email to verify your account."
    });
  } catch {
    return NextResponse.json({ message: "Server error." }, { status: 500 });
  }
}
