import Link from "next/link";
import { BriefcaseBusiness, CalendarClock, WalletCards, Star } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-10">
      <section className="mx-auto grid max-w-6xl items-center gap-10 py-10 lg:grid-cols-2">
        <div>
          <span className="badge bg-blue-100 text-blue-700">Mini CRM for students</span>
          <h1 className="mt-5 text-5xl font-black leading-tight text-slate-950">
            Freelance Task Manager
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            A web application where student freelancers can manage orders, clients,
            deadlines and income in one organized dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn-primary" href="/register">Create account</Link>
            <Link className="btn-secondary" href="/login">Login</Link>
          </div>
        </div>

        <div className="card">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Orders", "Track project status", BriefcaseBusiness],
              ["Deadlines", "See overdue work", CalendarClock],
              ["Finance", "Control income", WalletCards],
              ["Clients", "Rate cooperation", Star]
            ].map(([title, text, Icon]) => {
              const IconComponent = Icon as typeof BriefcaseBusiness;
              return (
                <div key={title as string} className="rounded-3xl bg-slate-50 p-5">
                  <IconComponent className="text-blue-600" />
                  <h3 className="mt-4 font-black">{title as string}</h3>
                  <p className="mt-1 text-sm text-slate-500">{text as string}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
