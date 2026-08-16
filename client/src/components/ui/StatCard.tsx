import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  trend?: string;
  icon: LucideIcon;
  accent?: "red" | "orange" | "gold" | "yellow";
}

const accents = {
  red: { bg: "bg-[#FFE2E3]", icon: "text-brand-red" },
  orange: { bg: "bg-[#FFF1D6]", icon: "text-brand-orange" },
  gold: { bg: "bg-[#FFF8D6]", icon: "text-[#9A7B0A]" },
  yellow: { bg: "bg-cream-beige", icon: "text-brown-muted" },
};

export default function StatCard({ label, value, sub, trend, icon: Icon, accent = "red" }: StatCardProps) {
  const style = accents[accent];
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="section-label">{label}</p>
        <div className={`rounded-xl p-2.5 ${style.bg}`}>
          <Icon className={`h-5 w-5 ${style.icon}`} strokeWidth={1.75} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-charcoal">{value}</p>
      <p className="mt-1.5 text-sm text-brown-muted">{sub}</p>
      {trend && <p className="mt-2 text-xs font-medium text-brand-orange">{trend}</p>}
    </div>
  );
}
