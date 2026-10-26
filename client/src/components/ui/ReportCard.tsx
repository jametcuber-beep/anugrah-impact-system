import { FileText, Download } from "lucide-react";
import Badge from "./Badge";

type ReportStatus = "active" | "pending" | "urgent" | "completed" | "funded";

export interface Report {
  id: string;
  title: string;
  description: string;
  date: string;
  status: ReportStatus;
}

interface ReportCardProps {
  reports: Report[];
  onOpen?: (id: string) => void;
}

export default function ReportCard({ reports, onOpen }: ReportCardProps) {
  return (
    <div className="space-y-3">
      {reports.map((r) => (
        <div
          key={r.id}
          className="group flex items-start gap-4 rounded-2xl border border-border-beige/40 bg-cream-soft/80 p-5 transition hover:border-brand-gold/50 hover:shadow-warm"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFE2E3]">
            <FileText className="h-5 w-5 text-brand-red" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-charcoal">{r.title}</h4>
              <Badge variant={r.status} label={r.status === "completed" ? "Ready" : undefined} />
            </div>
            <p className="mt-1 text-sm text-brown-muted">{r.description}</p>
            <p className="mt-2 text-xs font-medium text-brown-muted/80">{r.date}</p>
          </div>
          <button
            type="button"
            className="shrink-0 rounded-full p-2 text-brown-muted opacity-0 transition group-hover:opacity-100 hover:bg-cream-beige hover:text-brand-red"
            aria-label={`Open ${r.title}`}
            onClick={() => onOpen?.(r.id)}
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
