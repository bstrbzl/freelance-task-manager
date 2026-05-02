"use client";

import AppShell from "@/components/AppShell";
import { useEffect, useMemo, useState } from "react";

type TaskItem = {
  id: number;
  title: string;
  completed: boolean;
};

type Order = {
  id: number;
  title: string;
  status: string;
  client: {
    name: string;
  };
  tasks: TaskItem[];
};

export default function TasksPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    const response = await fetch("/api/orders");

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (!response.ok) {
      setError("Failed to load tasks.");
      setLoading(false);
      return;
    }

    setOrders(await response.json());
    setLoading(false);
  }

  async function toggleTask(task: TaskItem) {
    setError(null);
    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed })
    });

    const payload = await response.json().catch(() => ({ message: "Failed to update task." }));
    if (!response.ok) {
      setError(payload.message || "Failed to update task.");
      return;
    }

    load();
  }

  const tasks = useMemo(() => {
    return orders.flatMap((order) =>
      order.tasks.map((task) => ({
        ...task,
        orderTitle: order.title,
        clientName: order.client.name,
        orderStatus: order.status
      }))
    );
  }, [orders]);

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <AppShell><p className="font-bold text-slate-500">Loading tasks...</p></AppShell>;
  }

  return (
    <AppShell>
      <div className="mb-8">
        <span className="badge bg-orange-100 text-orange-700">Task Tracker</span>
        <h1 className="mt-3 text-4xl font-black">Small Tasks</h1>
        <p className="mt-2 text-slate-500">Track design, coding, sending and revision tasks for every order.</p>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {error && (
          <div className="card md:col-span-2 xl:col-span-3">
            <p className="text-sm font-semibold text-red-700">{error}</p>
          </div>
        )}
        {tasks.map((task) => (
          <article key={task.id} className="card">
            <label className="flex items-start gap-3">
              <input
                className="mt-1"
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task)}
              />
              <div>
                <h2 className={`font-black ${task.completed ? "text-slate-400 line-through" : ""}`}>
                  {task.title}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Order: {task.orderTitle}
                </p>
                <p className="text-sm text-slate-500">Client: {task.clientName}</p>
                <span className={`badge status-${task.orderStatus} mt-3`}>
                  {task.orderStatus.replace("_", " ")}
                </span>
              </div>
            </label>
          </article>
        ))}

        {tasks.length === 0 && (
          <div className="card">
            <p className="text-sm text-slate-500">No tasks yet. Add tasks inside Orders page.</p>
          </div>
        )}
      </section>
    </AppShell>
  );
}
