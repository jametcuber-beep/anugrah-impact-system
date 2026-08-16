type BadgeVariant = "active" | "pending" | "urgent" | "completed" | "funded";

const variants: Record<BadgeVariant, string> = {
  active: "badge-active",
  pending: "badge-pending",
  urgent: "badge-urgent",
  completed: "badge-completed",
  funded: "badge-funded",
};

const labels: Record<BadgeVariant, string> = {
  active: "Active",
  pending: "Pending",
  urgent: "Urgent",
  completed: "Completed",
  funded: "Funded",
};

interface BadgeProps {
  variant: BadgeVariant;
  label?: string;
}

export default function Badge({ variant, label }: BadgeProps) {
  return <span className={variants[variant]}>{label ?? labels[variant]}</span>;
}
