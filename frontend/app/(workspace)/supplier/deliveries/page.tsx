import Orders from "@/features/live/Orders";
import { Badge } from "@/components/ui/Badge";
export default function DeliverySchedulePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">S04</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Delivery Schedule & Dispatch
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage outbound shipment dates and carrier tracking.
          </p>
        </div>
      </div>
      <Orders id="S04" />
    </div>
  );
}
