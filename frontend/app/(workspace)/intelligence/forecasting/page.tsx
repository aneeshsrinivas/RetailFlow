import Insights from "@/features/live/Insights";
import { Badge } from "@/components/ui/Badge";
export default function DemandForecastPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">AI01</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Demand Forecast Overview
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Predicted unit demand across top SKUs for the next 30 days.
          </p>
        </div>
      </div>
      <Insights id="AI01" />
    </div>
  );
}
