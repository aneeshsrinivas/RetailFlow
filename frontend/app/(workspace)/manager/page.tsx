"use client";
import {
  useScope,
  useRead,
  Report,
  today,
  month,
  ProductRow,
  Order,
  Sales,
} from "@/features/live/shared";
import Link from "next/link";
import { MetricCard, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

import { formatCurrency } from "@/lib/utils";

export default function ManagerDashboardPage() {
  const { manager } = useScope();
  const q = useRead<Report | null>(
    manager + "/reports?from=" + month() + "&to=" + today(),
    null,
  );
  const catalog = useRead<ProductRow[]>(manager + "/products", []);
  const po = useRead<Order[]>(manager + "/orders", []);
  const vendors = useRead<{ id: string; business: string }[]>(
    "/manager/suppliers",
    [],
  );
  const products = catalog.data
    .filter((p) => p.low_stock)
    .map((p) => ({ ...p, status: "LOW_STOCK" }));
  const orders = Array.from(new Set(po.data.map((r) => r.id))).map((id) => {
    const lines = po.data.filter((r) => r.id === id);
    return {
      id,
      poNumber: id.slice(0, 8),
      supplierName:
        vendors.data.find((v) => v.id === lines[0].supplier)?.business ??
        lines[0].supplier,
      status: lines[0].state,
      totalAmount: lines.reduce((n, r) => n + r.price * r.quantity, 0),
    };
  });
  const totals = q.data?.totals;
  return (
    <div className="space-y-6">
      {q.feedback}
      {catalog.feedback}
      {po.feedback}
      {vendors.feedback}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Store Manager Dashboard
          </h1>
          <p className="text-sm text-ink-secondary">
            Real-time overview of revenue, stock health, and supplier purchase
            orders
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
        <MetricCard
          label="Monthly Revenue"
          value={formatCurrency(totals?.revenue ?? 0)}
          icon="trending_up"
        />
        <MetricCard
          label="Gross Margin"
          value={
            totals?.revenue
              ? ((totals.gross_profit / totals.revenue) * 100).toFixed(1) + "%"
              : "—"
          }
          icon="pie_chart"
        />
        <MetricCard
          label="Low Stock SKUs"
          value={String(products.length)}
          icon="warning"
          trendPositive={true}
        />
        <MetricCard
          label="Open Purchase Orders"
          value={String(
            orders.filter((r) => !["RECEIVED", "REJECTED"].includes(r.status))
              .length,
          )}
          icon="assignment"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-ink">
              Purchase Orders
            </h2>
            <Link
              href="/manager/purchase-orders"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-outline-subtle">
            {orders.map((po) => (
              <Link
                key={po.id}
                href={`/manager/purchase-orders/${po.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-hover/50"
              >
                <div>
                  <p className="font-mono text-xs font-medium text-primary">
                    {po.poNumber}
                  </p>
                  <p className="text-sm font-medium text-ink">
                    {po.supplierName}
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <Badge
                    variant={
                      po.status === "RECEIVED"
                        ? "success"
                        : po.status === "DISPATCHED"
                          ? "info"
                          : "neutral"
                    }
                  >
                    {po.status}
                  </Badge>
                  <p className="tabular-nums text-xs text-ink-muted">
                    {formatCurrency(po.totalAmount)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-ink">
              Inventory Snapshot
            </h2>
            <Link
              href="/manager/inventory"
              className="text-xs font-medium text-primary hover:underline"
            >
              Manage stock →
            </Link>
          </div>
          <div className="divide-y divide-outline-subtle">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/manager/products/${p.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-hover/50"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{p.name}</p>
                  <p className="font-mono text-xs text-ink-muted">{p.sku}</p>
                </div>
                <Badge
                  variant={p.status === "IN_STOCK" ? "success" : "warning"}
                >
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
