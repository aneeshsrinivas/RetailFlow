import Cashier from "@/features/live/Cashier";
import { Badge } from "@/components/ui/Badge";
export default function ProductLookupPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">C03</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Product Lookup
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Search SKUs, barcodes, stock levels, and unit prices.
          </p>
        </div>
      </div>
      <Cashier id="C03" />
    </div>
  );
}
