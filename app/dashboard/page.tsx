"use client";

import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import { formatDate, formatMoney, isOverdue } from "@/lib/format";
import { AlertTriangle, BriefcaseBusiness, CalendarClock, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";

type Deadline = {
  id: number;
  title: string;
  deadline: string;
  status: string;
  price: number;
  client: {
    name: string;
  };
};

type Dashboard = {
  totalOrders: number;
  activeOrders: number;
  overdueOrders: number;
  totalIncome: number;
  expectedIncome: number;
  upcomingDeadlines: Deadline[];
  deadlineAlerts: {
    id: number;
    title: string;
    clientName: string;
    level: "OVERDUE" | "DUE_TOMORROW" | "DUE_SOON";
    daysLeft: number;
  }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/dashboard");
    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!response.ok) {
      setError("Failed to load dashboard data.");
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
        <p className="font-bold text-slate-500">{error || "Loading dashboard..."}</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-8">
        <span className="badge bg-blue-100 text-blue-700">Dashboard</span>
        <h1 className="mt-3 text-4xl font-black text-slate-950">Freelance Overview</h1>
        <p className="mt-2 text-slate-500">Control orders, deadlines and income in one place.</p>
      </div>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="All Orders" value={data.totalOrders} icon={BriefcaseBusiness} />
        <StatCard title="Active Orders" value={data.activeOrders} icon={CalendarClock} />
        <StatCard title="Overdue" value={data.overdueOrders} icon={AlertTriangle} />
        <StatCard title="Paid Income" value={formatMoney(data.totalIncome)} icon={WalletCards} />
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <h2 className="text-xl font-black">Upcoming deadlines</h2>
          <div className="mt-5 space-y-3">
            {data.upcomingDeadlines.length === 0 && (
              <p className="text-sm text-slate-500">No active deadlines.</p>
            )}

            {data.upcomingDeadlines.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div>
                  <h3 className="font-black">{order.title}</h3>
                  <p className="text-sm text-slate-500">{order.client.name} • {formatMoney(order.price)}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-black ${isOverdue(order.deadline, order.status) ? "text-red-600" : "text-slate-700"}`}>
                    {formatDate(order.deadline)}
                  </p>
                  <span className={`badge status-${order.status}`}>{order.status.replace("_", " ")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-black">Payment summary</h2>
          <div className="mt-5 rounded-3xl bg-blue-50 p-5">
            <p className="text-sm font-bold text-blue-700">Expected payment</p>
            <h3 className="mt-2 text-3xl font-black text-blue-950">{formatMoney(data.expectedIncome)}</h3>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-500">
            This amount shows unpaid orders. When an order status becomes PAID, it moves to paid income.
          </p>
        </div>
      </section>

      <section className="mt-8 card">
        <h2 className="text-xl font-black">Deadline Alerts</h2>
        <p className="mt-1 text-sm text-slate-500">Critical reminders for orders that need attention now.</p>
        <div className="mt-5 space-y-3">
          {data.deadlineAlerts.length === 0 && (
            <p className="text-sm text-slate-500">No urgent deadline alerts.</p>
          )}
          {data.deadlineAlerts.map((alert) => {
            const style =
              alert.level === "OVERDUE"
                ? "bg-red-50 text-red-700 border-red-100"
                : alert.level === "DUE_TOMORROW"
                  ? "bg-amber-50 text-amber-700 border-amber-100"
                  : "bg-orange-50 text-orange-700 border-orange-100";
            const text =
              alert.level === "OVERDUE"
                ? `Overdue by ${Math.abs(alert.daysLeft)} day(s)`
                : alert.level === "DUE_TOMORROW"
                  ? "Due within 1 day"
                  : `Due in ${alert.daysLeft} day(s)`;

            return (
              <div key={alert.id} className={`rounded-2xl border px-4 py-3 ${style}`}>
                <p className="font-black">{alert.title}</p>
                <p className="text-sm">{alert.clientName} - {text}</p>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
