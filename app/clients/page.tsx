"use client";

import AppShell from "@/components/AppShell";
import { formatMoney } from "@/lib/format";
import { FormEvent, useEffect, useState } from "react";

type Client = {
  id: number;
  name: string;
  contact?: string | null;
  telegram?: string | null;
  instagram?: string | null;
  rating: number;
  notes?: string | null;
  orders: { price: number }[];
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    const response = await fetch("/api/clients");
    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!response.ok) {
      setError("Failed to load clients.");
      setLoading(false);
      return;
    }
    setClients(await response.json());
    setLoading(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError(null);
    setNotice(null);

    const formData = new FormData(form);

    const response = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        contact: formData.get("contact"),
        telegram: formData.get("telegram"),
        instagram: formData.get("instagram"),
        rating: Number(formData.get("rating")),
        notes: formData.get("notes")
      })
    });

    const payload = await response.json().catch(() => ({ message: "Failed to save client." }));
    if (!response.ok) {
      setError(payload.message || "Failed to save client.");
      setSaving(false);
      return;
    }

    form.reset();
    setSaving(false);
    setNotice("Client saved.");
    load();
  }

  async function remove(id: number) {
    if (!confirm("Delete this client and related orders?")) return;
    setError(null);
    const response = await fetch(`/api/clients/${id}`, { method: "DELETE" });
    const payload = await response.json().catch(() => ({ message: "Failed to delete client." }));
    if (!response.ok) {
      setError(payload.message || "Failed to delete client.");
      return;
    }
    setNotice("Client deleted.");
    load();
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <AppShell><p className="font-bold text-slate-500">Loading clients...</p></AppShell>;
  }

  return (
    <AppShell>
      <div className="mb-8">
        <span className="badge bg-emerald-100 text-emerald-700">Clients</span>
        <h1 className="mt-3 text-4xl font-black">Client Management</h1>
        <p className="mt-2 text-slate-500">Add contacts, rating and notes for each client.</p>
      </div>

      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <form onSubmit={submit} className="card">
          <h2 className="text-xl font-black">Add client</h2>

          <div className="mt-5">
            <label className="label">Name</label>
            <input className="input" name="name" required placeholder="Client name" />
          </div>

          <div className="mt-4">
            <label className="label">Contact</label>
            <input className="input" name="contact" placeholder="Phone or email" />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Telegram</label>
              <input className="input" name="telegram" placeholder="@username" />
            </div>
            <div>
              <label className="label">Instagram</label>
              <input className="input" name="instagram" placeholder="@profile" />
            </div>
          </div>

          <div className="mt-4">
            <label className="label">Rating</label>
            <select className="input" name="rating" defaultValue="5">
              <option value="5">5 — Excellent</option>
              <option value="4">4 — Good</option>
              <option value="3">3 — Normal</option>
              <option value="2">2 — Difficult</option>
              <option value="1">1 — Bad</option>
            </select>
          </div>

          <div className="mt-4">
            <label className="label">Notes</label>
            <textarea className="input" name="notes" rows={4} placeholder="Pays on time, explains tasks clearly..." />
          </div>

          <button className="btn-primary mt-5 w-full" disabled={saving}>
            {saving ? "Saving..." : "Save client"}
          </button>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {error && <p className="md:col-span-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
          {notice && <p className="md:col-span-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</p>}
          {clients.map((client) => {
            const total = client.orders.reduce((sum, order) => sum + order.price, 0);

            return (
              <article key={client.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-black">{client.name}</h2>
                    <p className="mt-1 text-sm text-slate-500">{client.contact || "No contact"}</p>
                  </div>
                  <span className="badge bg-yellow-100 text-yellow-700">★ {client.rating}</span>
                </div>

                <div className="mt-4 space-y-1 text-sm text-slate-600">
                  <p>Telegram: {client.telegram || "—"}</p>
                  <p>Instagram: {client.instagram || "—"}</p>
                  <p>Orders: {client.orders.length}</p>
                  <p className="font-black text-slate-900">Total: {formatMoney(total)}</p>
                </div>

                {client.notes && (
                  <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">{client.notes}</p>
                )}

                <button onClick={() => remove(client.id)} className="mt-4 text-sm font-bold text-red-600">
                  Delete
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
