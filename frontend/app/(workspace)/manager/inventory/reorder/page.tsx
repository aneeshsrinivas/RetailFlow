import Inventory from "@/features/live/Inventory";
import { Badge } from "@/components/ui/Badge";
export default function ReorderAlertsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">M09</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Low Stock Reorder Alerts
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review SKUs below reorder point and initiate purchase orders.
          </p>
        </div>
      </div>
      <Inventory id="M09" />
    </div>
  );
}
