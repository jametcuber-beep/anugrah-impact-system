import Badge from "./Badge";

interface ProgressCardProps {
  name: string;
  raised: number;
  goal: number;
  status: "active" | "funded" | "urgent" | "pending" | "completed";
  color: string;
}

function formatRupiahShort(n: number) {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1)} M`;
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(0)} Jt`;
  return `Rp ${n.toLocaleString("id-ID")}`;
}

export default function ProgressCard({ name, raised, goal, status, color }: ProgressCardProps) {
  const pct = Math.min(100, Math.round((raised / goal) * 100));

  return (
    <div className="rounded-2xl border border-border-beige/40 bg-cream-soft/80 p-5 transition hover:shadow-warm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold text-charcoal">{name}</h4>
          <p className="mt-1 text-sm text-brown-muted">
            {formatRupiahShort(raised)} of {formatRupiahShort(goal)}
          </p>
        </div>
        <Badge variant={status === "urgent" ? "urgent" : status === "funded" ? "funded" : status} />
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-medium text-brown-muted">
          <span>Funding progress</span>
          <span className="text-charcoal">{pct}%</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream-beige">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
