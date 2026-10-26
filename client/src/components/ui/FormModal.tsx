import { useEffect, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import Button from "./Button";

interface FormModalProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void | Promise<void>;
  submitting?: boolean;
  submitLabel?: string;
  children: ReactNode;
}

export default function FormModal({
  open,
  title,
  description,
  onClose,
  onSubmit,
  submitting = false,
  submitLabel = "Save",
  children,
}: FormModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-card-lg border border-border-beige/60 bg-cream-soft p-6 shadow-warm-lg"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-charcoal">{title}</h2>
            {description && <p className="mt-1 text-sm text-brown-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-brown-muted transition hover:bg-cream-beige hover:text-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit(e);
          }}
          className="space-y-4"
        >
          {children}
          <div className="flex justify-end gap-3 border-t border-border-beige/50 pt-5">
            <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? "Saving…" : submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-charcoal">{label}</label>
      {children}
    </div>
  );
}
