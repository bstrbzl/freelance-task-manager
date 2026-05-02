"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useState } from "react";

function VerifyEmailInner() {
  const params = useSearchParams();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("Enter the 6-digit code from your email.");
  const [email, setEmail] = useState(() => String(params.get("email") || ""));
  const [code, setCode] = useState("");

  async function submitCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("Verifying code...");

    const response = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code })
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      setStatus("error");
      setMessage(payload?.message || "Failed to verify code.");
      return;
    }

    setStatus("success");
    setMessage("Email verified. Redirecting to dashboard...");
    window.location.href = "/dashboard";
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <div className="card w-full max-w-md">
        <span className="badge bg-indigo-100 text-indigo-700">Email verification</span>
        <h1 className="mt-4 text-3xl font-black">Account verification</h1>
        <p
          className={`mt-4 rounded-2xl p-3 text-sm font-bold ${
            status === "success"
              ? "bg-emerald-50 text-emerald-700"
              : status === "error"
                ? "bg-red-50 text-red-600"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {message}
        </p>

        <form onSubmit={submitCode} className="mt-5 space-y-3">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
          </div>
          <div>
            <label className="label">Verification code</label>
            <input
              className="input"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
            />
          </div>
          <button className="btn-primary w-full" disabled={status === "loading"}>
            {status === "loading" ? "Verifying..." : "Verify code"}
          </button>
        </form>
        <div className="mt-6">
          <Link href="/login" className="btn-primary block text-center">
            Go to login
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center px-5 py-10">
          <div className="card w-full max-w-md">
            <span className="badge bg-indigo-100 text-indigo-700">Email verification</span>
            <h1 className="mt-4 text-3xl font-black">Account verification</h1>
            <p className="mt-4 rounded-2xl bg-slate-100 p-3 text-sm font-bold text-slate-600">
              Loading verification...
            </p>
            <div className="mt-6">
              <Link href="/login" className="btn-primary block text-center">
                Go to login
              </Link>
            </div>
          </div>
        </main>
      }
    >
      <VerifyEmailInner />
    </Suspense>
  );
}
