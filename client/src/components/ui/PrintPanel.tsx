import type { ReactNode } from "react";
import { X } from "lucide-react";
import Button from "./Button";

export default function PrintPanel({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:static print:p-0">
      <button
        type="button"
        className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm print:hidden"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-card-lg border border-border-beige/60 bg-cream-soft p-6 shadow-warm-lg print:max-h-none print:w-full print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div className="mb-5 flex items-start justify-between gap-4 print:hidden">
          <h2 className="text-xl font-bold text-charcoal">{title}</h2>
          <div className="flex items-center gap-2">
            <Button type="button" variant="primary" onClick={() => window.print()}>
              Print / PDF
            </Button>
            <button type="button" onClick={onClose} className="rounded-full p-2 text-brown-muted hover:bg-cream-beige">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="bg-white p-8 text-charcoal">{children}</div>
      </div>
    </div>
  );
}
