import Insights from "@/features/live/Insights";
import { Badge } from "@/components/ui/Badge";
export default function NotificationCenterPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">G01</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Notifications Center
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Alerts for low stock, dispatched POs, and system milestones.
          </p>
        </div>
      </div>
      <Insights id="G01" />
    </div>
  );
}
