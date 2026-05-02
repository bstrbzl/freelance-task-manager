"use client";

import AppShell from "@/components/AppShell";
import { formatDate, formatMoney, isOverdue } from "@/lib/format";
import { useEffect, useMemo, useState } from "react";

type Order = {
  id: number;
  title: string;
  price: number;
  deadline: string;
  status: "NEW" | "IN_PROGRESS" | "COMPLETED" | "PAID";
  client: { name: string };
};

const columns: Array<{ status: Order["status"]; label: string }> = [
  { status: "NEW", label: "New" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "COMPLETED", label: "Completed" },
  { status: "PAID", label: "Paid" }
];

export default function KanbanPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/orders");
    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!response.ok) {
      setError("Failed to load board.");
      return;
    }
    setError(null);
    setOrders(await response.json());
  }

  async function move(orderId: number, status: Order["status"]) {
    const response = await fetch(`/api/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({ message: "Failed to move order." }));
      setError(data.message || "Failed to move order.");
      return;
    }
    await load();
  }

  const grouped = useMemo(() => {
    return columns.map((column) => ({
      ...column,
      items: orders.filter((order) => order.status === column.status)
    }));
  }, [orders]);

  useEffect(() => {
    load();
  }, []);

  return (
    <AppShell>
      <div className="mb-8">
        <span className="badge bg-indigo-100 text-indigo-700">Kanban Board</span>
        <h1 className="mt-3 text-4xl font-black">Order Workflow</h1>
        <p className="mt-2 text-slate-500">Visual pipeline: New - In Progress - Completed - Paid.</p>
      </div>

      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

      <section className="grid gap-4 xl:grid-cols-4">
        {grouped.map((column) => (
          <div key={column.status} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wide text-slate-700">{column.label}</h2>
              <span className="badge bg-white text-slate-700">{column.items.length}</span>
            </div>

            <div className="space-y-3">
              {column.items.length === 0 && (
                <p className="rounded-2xl bg-white p-3 text-xs text-slate-500">No orders.</p>
              )}

              {column.items.map((order) => (
                <article key={order.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <h3 className="font-black">{order.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{order.client.name} - {formatMoney(order.price)}</p>
                  <p className={`mt-2 text-xs font-bold ${isOverdue(order.deadline, order.status) ? "text-red-600" : "text-slate-500"}`}>
                    Deadline: {formatDate(order.deadline)}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {columns.map((target) => (
                      <button
                        key={target.status}
                        onClick={() => move(order.id, target.status)}
                        disabled={target.status === order.status}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold disabled:opacity-40"
                      >
                        {target.label}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </AppShell>
  );
}
