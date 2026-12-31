import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-outline-subtle bg-surface shadow-card",
        className
      )}
    >
      {children}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  trend,
  trendPositive = true,
  icon,
}: {
  label: string;
  value: string;
  trend?: string;
  trendPositive?: boolean;
  icon: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="tabular-nums text-2xl font-semibold tracking-tight text-ink">
            {value}
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-container text-primary">
          <span className="material-symbols-outlined">{icon}</span>
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span
            className={cn(
              "font-medium tabular-nums",
              trendPositive ? "text-success" : "text-error"
            )}
          >
            {trend}
          </span>
          <span className="text-ink-muted">vs previous period</span>
        </div>
      )}
    </Card>
  );
}
