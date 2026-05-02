"use client";

import AppShell from "@/components/AppShell";
import { formatDate, formatMoney, isOverdue } from "@/lib/format";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Client = {
  id: number;
  name: string;
};

type TaskItem = {
  id: number;
  title: string;
  completed: boolean;
};

type Order = {
  id: number;
  title: string;
  price: number;
  deadline: string;
  status: "NEW" | "IN_PROGRESS" | "COMPLETED" | "PAID";
  description?: string | null;
  clientId: number;
  client: Client;
  tasks: TaskItem[];
  review?: { id: number } | null;
};

const statuses = ["NEW", "IN_PROGRESS", "COMPLETED", "PAID"];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reviewOrderId, setReviewOrderId] = useState<number | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    const [ordersResponse, clientsResponse] = await Promise.all([
      fetch("/api/orders"),
      fetch("/api/clients")
    ]);

    if (ordersResponse.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (!ordersResponse.ok || !clientsResponse.ok) {
      setError("Failed to load orders data.");
      setLoading(false);
      return;
    }

    setOrders(await ordersResponse.json());
    setClients(await clientsResponse.json());
    setLoading(false);
  }

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError(null);
    setNotice(null);
    const formData = new FormData(form);

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.get("title"),
        price: Number(formData.get("price")),
        deadline: formData.get("deadline"),
        status: formData.get("status"),
        description: formData.get("description"),
        clientId: Number(formData.get("clientId"))
      })
    });

    const payload = await response.json().catch(() => ({ message: "Failed to save order." }));
    if (!response.ok) {
      setError(payload.message || "Failed to save order.");
      setSaving(false);
      return;
    }

    form.reset();
    setNotice("Order saved.");
    setSaving(false);
    load();
  }

  async function updateStatus(order: Order, status: string) {
    setError(null);
    const response = await fetch(`/api/orders/${order.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    const payload = await response.json().catch(() => ({ message: "Failed to update status." }));
    if (!response.ok) {
      setError(payload.message || "Failed to update status.");
      return;
    }

    setNotice("Order status updated.");
    load();
  }

  async function deleteOrder(id: number) {
    if (!confirm("Delete order?")) return;
    setError(null);
    const response = await fetch(`/api/orders/${id}`, { method: "DELETE" });
    const payload = await response.json().catch(() => ({ message: "Failed to delete order." }));
    if (!response.ok) {
      setError(payload.message || "Failed to delete order.");
      return;
    }
    setNotice("Order deleted.");
    load();
  }

  async function addTask(orderId: number, title: string) {
    if (!title.trim()) return;
    setError(null);

    const response = await fetch(`/api/orders/${orderId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });

    const payload = await response.json().catch(() => ({ message: "Failed to add task." }));
    if (!response.ok) {
      setError(payload.message || "Failed to add task.");
      return;
    }

    load();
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

  async function submitReview(event: FormEvent<HTMLFormElement>, order: Order) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/client-reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: order.id,
        paysOnTime: Number(formData.get("paysOnTime")),
        clarity: Number(formData.get("clarity")),
        revisions: Number(formData.get("revisions")),
        communication: Number(formData.get("communication")),
        comment: formData.get("comment")
      })
    });

    const payload = await response.json().catch(() => ({ message: "Failed to save client rating." }));
    if (!response.ok) {
      setError(payload.message || "Failed to save client rating.");
      return;
    }

    setReviewOrderId(null);
    setNotice("Client rating saved.");
    load();
  }

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
      const matchesSearch =
        order.title.toLowerCase().includes(search.toLowerCase()) ||
        order.client.name.toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <AppShell><p className="font-bold text-slate-500">Loading orders...</p></AppShell>;
  }

  return (
    <AppShell>
      <div className="mb-8">
        <span className="badge bg-violet-100 text-violet-700">Orders</span>
        <h1 className="mt-3 text-4xl font-black">Order Management</h1>
        <p className="mt-2 text-slate-500">Create freelance orders, control statuses and add small tasks.</p>
      </div>

      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <form onSubmit={createOrder} className="card">
          <h2 className="text-xl font-black">Add order</h2>

          <div className="mt-5">
            <label className="label">Title</label>
            <input className="input" name="title" required placeholder="Landing page design" />
          </div>

          <div className="mt-4">
            <label className="label">Client</label>
            <select className="input" name="clientId" required>
              <option value="">Choose client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Price</label>
              <input className="input" name="price" type="number" min="0" required placeholder="50000" />
            </div>
            <div>
              <label className="label">Deadline</label>
              <input className="input" name="deadline" type="date" required />
            </div>
          </div>

          <div className="mt-4">
            <label className="label">Status</label>
            <select className="input" name="status" defaultValue="NEW">
              {statuses.map((status) => (
                <option key={status} value={status}>{status.replace("_", " ")}</option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label className="label">Description</label>
            <textarea className="input" name="description" rows={4} placeholder="Task description..." />
          </div>

          <button className="btn-primary mt-5 w-full" disabled={saving}>
            {saving ? "Saving..." : "Save order"}
          </button>
        </form>

        <div>
          {error && <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
          {notice && <p className="mb-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</p>}
          <div className="mb-4 flex flex-wrap gap-3">
            <input className="input max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or client..." />
            <select className="input max-w-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>{status.replace("_", " ")}</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {filtered.map((order) => (
              <article key={order.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black">{order.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{order.client.name} • {formatMoney(order.price)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`badge status-${order.status}`}>{order.status.replace("_", " ")}</span>
                    <p className={`mt-2 text-sm font-bold ${isOverdue(order.deadline, order.status) ? "text-red-600" : "text-slate-500"}`}>
                      Deadline: {formatDate(order.deadline)}
                    </p>
                  </div>
                </div>

                {order.description && (
                  <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">{order.description}</p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {statuses.map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(order, status)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black transition hover:bg-slate-50"
                    >
                      {status.replace("_", " ")}
                    </button>
                  ))}
                  <button
                    onClick={() => setInvoiceOrder(order)}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-black text-blue-700"
                  >
                    Generate invoice
                  </button>
                  <button onClick={() => deleteOrder(order.id)} className="ml-auto text-sm font-bold text-red-600">
                    Delete
                  </button>
                </div>

                {(order.status === "COMPLETED" || order.status === "PAID") && (
                  <div className="mt-5 rounded-2xl border border-slate-100 p-4">
                    {!order.review && reviewOrderId !== order.id && (
                      <button
                        onClick={() => setReviewOrderId(order.id)}
                        className="rounded-xl bg-yellow-100 px-3 py-2 text-xs font-black text-yellow-800"
                      >
                        Rate client
                      </button>
                    )}
                    {order.review && (
                      <p className="text-sm font-semibold text-emerald-700">Client already rated for this order.</p>
                    )}

                    {!order.review && reviewOrderId === order.id && (
                      <form className="mt-3 grid gap-3" onSubmit={(event) => submitReview(event, order)}>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <select name="paysOnTime" className="input" defaultValue="5">
                            <option value="5">Pays on time: 5</option>
                            <option value="4">Pays on time: 4</option>
                            <option value="3">Pays on time: 3</option>
                            <option value="2">Pays on time: 2</option>
                            <option value="1">Pays on time: 1</option>
                          </select>
                          <select name="clarity" className="input" defaultValue="5">
                            <option value="5">Task clarity: 5</option>
                            <option value="4">Task clarity: 4</option>
                            <option value="3">Task clarity: 3</option>
                            <option value="2">Task clarity: 2</option>
                            <option value="1">Task clarity: 1</option>
                          </select>
                          <select name="revisions" className="input" defaultValue="5">
                            <option value="5">Revision comfort: 5</option>
                            <option value="4">Revision comfort: 4</option>
                            <option value="3">Revision comfort: 3</option>
                            <option value="2">Revision comfort: 2</option>
                            <option value="1">Revision comfort: 1</option>
                          </select>
                          <select name="communication" className="input" defaultValue="5">
                            <option value="5">Communication comfort: 5</option>
                            <option value="4">Communication comfort: 4</option>
                            <option value="3">Communication comfort: 3</option>
                            <option value="2">Communication comfort: 2</option>
                            <option value="1">Communication comfort: 1</option>
                          </select>
                        </div>
                        <textarea name="comment" className="input" rows={3} placeholder="Comment about cooperation (optional)" />
                        <div className="flex gap-2">
                          <button className="btn-secondary">Save rating</button>
                          <button
                            type="button"
                            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black"
                            onClick={() => setReviewOrderId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                <div className="mt-5 border-t border-slate-100 pt-5">
                  <h3 className="font-black">Task tracker</h3>
                  <div className="mt-3 space-y-2">
                    {order.tasks.map((task) => (
                      <label key={task.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                        <input type="checkbox" checked={task.completed} onChange={() => toggleTask(task)} />
                        <span className={task.completed ? "text-slate-400 line-through" : "font-semibold text-slate-700"}>
                          {task.title}
                        </span>
                      </label>
                    ))}
                  </div>

                  <form
                    className="mt-3 flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const input = event.currentTarget.elements.namedItem("task") as HTMLInputElement;
                      addTask(order.id, input.value);
                      input.value = "";
                    }}
                  >
                    <input className="input" name="task" placeholder="Add small task..." />
                    <button className="btn-secondary whitespace-nowrap">Add</button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {invoiceOrder && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-slate-500">Invoice Preview</p>
                <h2 className="text-2xl font-black">Freelance Task Manager</h2>
              </div>
              <button
                onClick={() => setInvoiceOrder(null)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
              <p><span className="font-bold">Client:</span> {invoiceOrder.client.name}</p>
              <p><span className="font-bold">Order:</span> {invoiceOrder.title}</p>
              <p><span className="font-bold">Price:</span> {formatMoney(invoiceOrder.price)}</p>
              <p><span className="font-bold">Deadline:</span> {formatDate(invoiceOrder.deadline)}</p>
              <p><span className="font-bold">Status:</span> {invoiceOrder.status.replace("_", " ")}</p>
              <p><span className="font-bold">Issued at:</span> {formatDate(new Date())}</p>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => window.print()} className="btn-secondary">Print</button>
              <button onClick={() => setInvoiceOrder(null)} className="btn-primary">Done</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
