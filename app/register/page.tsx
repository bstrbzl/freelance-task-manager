"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setSuccess("");
    setLoading(true);

    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password"))
    };

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    setLoading(false);

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      setError(data?.message || "Registration failed.");
      return;
    }

    const data = await response.json().catch(() => null);
    setSuccess(data?.message || "Registration successful.");
    const email = String(payload.email);
    form.reset();
    window.location.href = `/verify-email?email=${encodeURIComponent(email)}`;
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <form onSubmit={submit} className="card w-full max-w-md">
        <span className="badge bg-emerald-100 text-emerald-700">Start working</span>
        <h1 className="mt-4 text-3xl font-black">Create account</h1>
        <p className="mt-2 text-sm text-slate-500">
          Register as a student freelancer and manage your orders.
        </p>

        {error && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-600">{error}</p>}
        {success && <p className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{success}</p>}
        {success && <p className="mt-3 rounded-2xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-700">{success}</p>}

        <div className="mt-6">
          <label className="label">Name</label>
          <input className="input" name="name" placeholder="Your name" required />
        </div>

        <div className="mt-4">
          <label className="label">Email</label>
          <input className="input" name="email" type="email" placeholder="student@example.com" required />
        </div>

        <div className="mt-4">
          <label className="label">Password</label>
          <input className="input" name="password" type="password" placeholder="Minimum 8 characters" required minLength={8} />
        </div>

        <button disabled={loading} className="btn-primary mt-6 w-full">
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="mt-5 text-center text-sm text-slate-500">
          Already have account? <Link className="font-bold text-blue-600" href="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
