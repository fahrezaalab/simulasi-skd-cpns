import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  caption?: string;
  accent?: "navy" | "gold" | "emerald";
}

const accents = {
  navy: "bg-navy-50 text-navy-700",
  gold: "bg-gold-50 text-gold-600",
  emerald: "bg-emerald-50 text-emerald-700",
};

export function StatCard({ icon: Icon, label, value, caption, accent = "navy" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accents[accent]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950">{value}</p>
      {caption && <p className="mt-1 text-xs text-slate-500">{caption}</p>}
    </div>
  );
}
