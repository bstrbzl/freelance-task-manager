"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BriefcaseBusiness, LayoutDashboard, Users, WalletCards, ClipboardList, LayoutGrid, LogOut } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/orders", label: "Orders", icon: BriefcaseBusiness },
  { href: "/kanban", label: "Kanban", icon: LayoutGrid },
  { href: "/finance", label: "Finance", icon: WalletCards },
  { href: "/tasks", label: "Task Tracker", icon: ClipboardList }
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-slate-200 bg-white/85 p-5 backdrop-blur-xl lg:block">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 font-black text-white">
          FT
        </div>
        <div>
          <h1 className="text-sm font-black leading-tight text-slate-900">Freelance Task</h1>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Manager CRM</p>
        </div>
      </Link>

      <nav className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={logout}
        className="absolute bottom-5 left-5 right-5 flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
