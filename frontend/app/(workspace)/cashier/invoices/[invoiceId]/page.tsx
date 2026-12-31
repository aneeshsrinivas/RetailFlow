import Cashier from "@/features/live/Cashier";
import { Badge } from "@/components/ui/Badge";
export default function InvoiceReceiptPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">C06</Badge>
            <span className="text-xs font-medium text-ink-muted">
              RetailFlow Workspace
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Invoice & Receipt
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Printable thermal receipt and itemized tax invoice preview.
          </p>
        </div>
      </div>
      <Cashier id="C06" />
    </div>
  );
}
