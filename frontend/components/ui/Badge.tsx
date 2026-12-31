import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "primary" | "success" | "warning" | "error" | "info";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface-hover text-ink-secondary border-outline",
  primary: "bg-primary-container text-primary-active border-indigo-200",
  success: "bg-success-container text-success-foreground border-green-200",
  warning: "bg-warning-container text-warning-foreground border-amber-200",
  error: "bg-error-container text-error-foreground border-red-200",
  info: "bg-info-container text-info-foreground border-blue-200",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
