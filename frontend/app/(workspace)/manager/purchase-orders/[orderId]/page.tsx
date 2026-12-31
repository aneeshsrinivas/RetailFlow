import Orders from "@/features/live/Orders";
import { Badge } from "@/components/ui/Badge";
export default function PurchaseOrderDetailsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">M14</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Purchase Order Detail
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review PO line items, delivery timeline, and fulfillment status.
          </p>
        </div>
      </div>
      <Orders id="M14" />
    </div>
  );
}
