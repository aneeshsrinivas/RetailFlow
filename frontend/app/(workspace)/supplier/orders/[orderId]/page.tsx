import Orders from "@/features/live/Orders";
import { Badge } from "@/components/ui/Badge";
export default function OrderFulfillmentPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">S03</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Purchase Order Fulfillment
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Confirm quantities, packing status, and dispatch details.
          </p>
        </div>
      </div>
      <Orders id="S03" />
    </div>
  );
}
