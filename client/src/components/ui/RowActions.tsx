import { Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

export default function RowActions({
  onEdit,
  onDelete,
  children,
}: {
  onEdit?: () => void;
  onDelete?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {children}
      {onEdit && (
        <button type="button" className="text-slate-400 hover:text-charcoal" onClick={onEdit} title="Edit">
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {onDelete && (
        <button type="button" className="text-slate-400 hover:text-red-500" onClick={onDelete} title="Remove">
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ActionLink({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="text-xs font-semibold text-brand-orange hover:text-brand-red"
      onClick={onClick}
    >
      {label}
    </button>
  );
}
