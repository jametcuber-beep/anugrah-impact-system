import Badge from "./Badge";
import { Users } from "lucide-react";

type PartnerStatus = "active" | "pending" | "urgent" | "completed";

export interface PartnerActivity {
  id: string;
  name: string;
  type: string;
  update: string;
  status: PartnerStatus;
}

interface PartnerActivityCardProps {
  partners: PartnerActivity[];
}

export default function PartnerActivityCard({ partners }: PartnerActivityCardProps) {
  return (
    <div className="space-y-3">
      {partners.map((p) => (
        <div
          key={p.id}
          className="flex gap-4 rounded-2xl border border-border-beige/40 bg-cream-soft/80 p-4 transition hover:shadow-warm"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-beige">
            <Users className="h-5 w-5 text-brand-orange" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-charcoal">{p.name}</h4>
              <Badge variant={p.status} />
            </div>
            <p className="mt-0.5 text-xs font-medium text-brand-orange">{p.type}</p>
            <p className="mt-1.5 text-sm text-brown-muted">{p.update}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
