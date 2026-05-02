import { LucideIcon } from "lucide-react";

type Props = {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
};

export default function StatCard({ title, value, description, icon: Icon }: Props) {
  return (
    <article className="card relative overflow-hidden">
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blue-50" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-black text-slate-900">{value}</h3>
          {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
        </div>
        <div className="relative z-10 grid h-11 w-11 place-items-center rounded-xl bg-blue-100 text-blue-700">
          <Icon size={22} />
        </div>
      </div>
    </article>
  );
}
