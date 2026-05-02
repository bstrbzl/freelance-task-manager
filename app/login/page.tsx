"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      email: String(formData.get("email")),
      password: String(formData.get("password"))
    };

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    setLoading(false);

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      setError(data?.message || "Incorrect email or password.");
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <form onSubmit={submit} className="card w-full max-w-md">
        <span className="badge bg-blue-100 text-blue-700">Welcome back</span>
        <h1 className="mt-4 text-3xl font-black">Login</h1>
        <p className="mt-2 text-sm text-slate-500">
          Demo account after seed: student@example.com / 12345678
        </p>

        {error && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-600">{error}</p>}

        <div className="mt-6">
          <label className="label">Email</label>
          <input className="input" name="email" type="email" placeholder="student@example.com" required />
        </div>

        <div className="mt-4">
          <label className="label">Password</label>
          <input className="input" name="password" type="password" placeholder="12345678" required />
        </div>

        <button disabled={loading} className="btn-primary mt-6 w-full">
          {loading ? "Loading..." : "Login"}
        </button>

        <p className="mt-5 text-center text-sm text-slate-500">
          No account? <Link className="font-bold text-blue-600" href="/register">Register</Link>
        </p>
      </form>
    </main>
  );
}
