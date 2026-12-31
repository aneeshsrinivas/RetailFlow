import Insights from "@/features/live/Insights";
import { Badge } from "@/components/ui/Badge";
export default function SalesAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">M17</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Sales Analytics
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Analyze revenue trends, basket size, and category performance.
          </p>
        </div>
      </div>
      <Insights id="M17" />
    </div>
  );
}
