import Inventory from "@/features/live/Inventory";
import { Badge } from "@/components/ui/Badge";
export default function ProductDetailsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">M05</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Product Detail
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Full SKU metadata, stock movement history, and supplier details.
          </p>
        </div>
      </div>
      <Inventory id="M05" />
    </div>
  );
}
