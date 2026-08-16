import type { ReactNode } from "react";

interface ChartCardProps {
  label: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function ChartCard({ label, title, description, children, className = "" }: ChartCardProps) {
  return (
    <div className={`card p-6 ${className}`}>
      <p className="section-label">{label}</p>
      <h3 className="mt-1 text-lg font-bold text-charcoal">{title}</h3>
      {description && <p className="mt-1 text-sm text-brown-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}
