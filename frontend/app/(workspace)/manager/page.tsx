import Link from "next/link";
import { MetricCard, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MOCK_PRODUCTS, MOCK_PURCHASE_ORDERS } from "@/mocks/data";
import { formatCurrency } from "@/lib/utils";

export default function ManagerDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Store Manager Dashboard
          </h1>
          <p className="text-sm text-ink-secondary">
            Real-time overview of revenue, stock health, and supplier purchase orders
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/manager/purchase-orders/new">
            <Button variant="outline">Create Purchase Order</Button>
          </Link>
          <Link href="/manager/products/new">
            <Button>Add Product</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard label="Monthly Revenue" value="$128,420.00" trend="+14.8%" icon="trending_up" />
        <MetricCard label="Gross Margin" value="38.4%" trend="+1.2%" icon="pie_chart" />
        <MetricCard label="Low Stock SKUs" value="2" trend="-3 items" icon="warning" trendPositive={true} />
        <MetricCard label="Open Purchase Orders" value="3" icon="assignment" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-ink">Purchase Orders</h2>
            <Link href="/manager/purchase-orders" className="text-xs font-medium text-primary hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-outline-subtle">
            {MOCK_PURCHASE_ORDERS.map((po) => (
              <Link
                key={po.id}
                href={`/manager/purchase-orders/${po.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-hover/50"
              >
                <div>
                  <p className="font-mono text-xs font-medium text-primary">{po.poNumber}</p>
                  <p className="text-sm font-medium text-ink">{po.supplierName}</p>
                </div>
                <div className="text-right space-y-1">
                  <Badge variant={po.status === "RECEIVED" ? "success" : po.status === "DISPATCHED" ? "info" : "neutral"}>
                    {po.status}
                  </Badge>
                  <p className="tabular-nums text-xs text-ink-muted">{formatCurrency(po.totalAmount)}</p>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-ink">Inventory Snapshot</h2>
            <Link href="/manager/inventory" className="text-xs font-medium text-primary hover:underline">
              Manage stock →
            </Link>
          </div>
          <div className="divide-y divide-outline-subtle">
            {MOCK_PRODUCTS.map((p) => (
              <Link
                key={p.id}
                href={`/manager/products/${p.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-hover/50"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{p.name}</p>
                  <p className="font-mono text-xs text-ink-muted">{p.sku}</p>
                </div>
                <Badge variant={p.status === "IN_STOCK" ? "success" : "warning"}>
                  {p.stock} units
                </Badge>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
