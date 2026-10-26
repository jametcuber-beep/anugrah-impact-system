import type { LucideIcon } from "lucide-react";
import Pagination from "./Pagination";

interface PageHeaderProps {
  label?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-brand-red" role="alert">
      {message}
    </p>
  );
}

export function PageHeader({ label, title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        {label && <p className="section-label mb-1">{label}</p>}
        <h2 className="text-3xl font-bold tracking-tight text-charcoal">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-sm text-brown-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

interface LegacyStatCardProps {
  label: string;
  value: string | number;
  sub: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

export function StatCard({ label, value, sub, icon: Icon, iconBg, iconColor }: LegacyStatCardProps) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <p className="section-label">{label}</p>
        <div className={`rounded-xl p-2.5 ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} strokeWidth={1.75} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-charcoal">{value}</p>
      <p className="mt-1.5 text-sm text-brown-muted">{sub}</p>
    </div>
  );
}

export function StatusDot({ color }: { color: string }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${color}`} />;
}

export function TableWrap({
  children,
  count,
  filter,
  page,
  pages,
  total,
  onPage,
}: {
  children: React.ReactNode;
  count?: string;
  filter?: React.ReactNode;
  page?: number;
  pages?: number;
  total?: number;
  onPage?: (page: number) => void;
}) {
  return (
    <div className="card overflow-hidden">
      {(filter || count) && (
        <div className="flex items-center justify-between border-b border-border-beige/50 px-6 py-4">
          <div>{filter}</div>
          {count && <span className="text-sm text-brown-muted">{count}</span>}
        </div>
      )}
      <div className="overflow-x-auto">{children}</div>
      {onPage != null && page != null && pages != null && pages > 1 && total != null && (
        <div className="border-t border-border-beige/50 px-6">
          <Pagination page={page} pages={pages} total={total} onPage={onPage} />
        </div>
      )}
    </div>
  );
}

export function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-brown-muted">
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-6 py-4 text-sm text-charcoal ${className}`}>{children}</td>;
}
