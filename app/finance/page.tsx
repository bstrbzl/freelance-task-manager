"use client";

import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import { formatMoney } from "@/lib/format";
import { Banknote, TrendingUp, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

type Finance = {
  expectedPayment: number;
  receivedPayment: number;
  monthlyStats: { month: string; total: number }[];
  profitableClients: { client: string; total: number }[];
};

export default function FinancePage() {
  const [data, setData] = useState<Finance | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/finance");

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (!response.ok) {
      setError("Failed to load finance data.");
      return;
    }

    setError(null);
    setData(await response.json());
  }

  useEffect(() => {
    load();
  }, []);

  if (!data) {
    return (
      <AppShell>
        <p className="font-bold text-slate-500">{error || "Loading finance..."}</p>
      </AppShell>
    );
  }

  const total = data.expectedPayment + data.receivedPayment;

  return (
    <AppShell>
      <div className="mb-8">
        <span className="badge bg-blue-100 text-blue-700">Finance</span>
        <h1 className="mt-3 text-4xl font-black">Money Tracking</h1>
        <p className="mt-2 text-slate-500">Track expected payment, received payment and profitable clients.</p>
      </div>

      <section className="grid gap-5 md:grid-cols-3">
        <StatCard title="Expected Payment" value={formatMoney(data.expectedPayment)} icon={Banknote} />
        <StatCard title="Received Payment" value={formatMoney(data.receivedPayment)} icon={TrendingUp} />
        <StatCard title="Total Projects Value" value={formatMoney(total)} icon={Wallet} />
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-2">
        <div className="card">
          <h2 className="text-xl font-black">Monthly statistics</h2>
          <div className="mt-5 space-y-3">
            {data.monthlyStats.length === 0 && <p className="text-sm text-slate-500">No paid orders yet.</p>}
            {data.monthlyStats.map((item) => (
              <div key={item.month} className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold">{item.month}</span>
                  <span className="font-black">{formatMoney(item.total)}</span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, (item.total / Math.max(total, 1)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-black">Most profitable clients</h2>
          <div className="mt-5 space-y-3">
            {data.profitableClients.map((item, index) => (
              <div key={item.client} className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-black text-blue-600">#{index + 1}</p>
                  <h3 className="font-black">{item.client}</h3>
                </div>
                <p className="font-black">{formatMoney(item.total)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
