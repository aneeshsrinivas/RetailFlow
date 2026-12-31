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

export default function CashierDashboardPage() {
  const { cashier, user } = useScope();
  const q = useRead<Sales>(cashier + "/sales?day=" + today(), {
    transactions: [],
    summary: [],
  });
  const transactions = q.data.transactions.map((t) => ({
    ...t,
    invoiceNumber: t.id,
    cashierName: user?.fullName,
    itemsCount: t.items_count ?? "—",
    paymentMethod: t.payment,
    status: "Paid",
    totalAmount: t.total,
  }));
  const revenue = q.data.summary.reduce((n, r) => n + r.total, 0);
  return (
    <div className="space-y-6">
      {q.feedback}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Cashier Dashboard
          </h1>
          <p className="text-sm text-ink-secondary">
            {user?.fullName} · {today()}
          </p>
        </div>
        <Link href="/cashier/pos">
          <Button size="lg">
            <span className="material-symbols-outlined text-[18px]">
              point_of_sale
            </span>
            Start New Sale
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Today's Sales"
          value={formatCurrency(revenue)}
          icon="payments"
        />
        <MetricCard
          label="Transactions"
          value={String(transactions.length)}
          icon="receipt_long"
        />
        <MetricCard
          label="Average Basket"
          value={formatCurrency(revenue / (transactions.length || 1))}
          icon="shopping_basket"
        />
        <MetricCard
          label="Cash sales"
          value={formatCurrency(
            q.data.summary.find((r) => r.payment === "CASH")?.total ?? 0,
          )}
          icon="account_balance_wallet"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-ink">
            Recent Transactions
          </h2>
          <Link
            href="/cashier/transactions"
            className="text-xs font-medium text-primary hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-variant text-xs font-medium text-ink-muted">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Cashier</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface-hover/50">
                  <td className="px-5 py-3">
                    <Link
                      href={`/cashier/invoices/${tx.invoiceNumber}`}
                      className="font-mono text-xs font-medium text-primary hover:underline"
                    >
                      {tx.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">
                    {tx.cashierName}
                  </td>
                  <td className="px-5 py-3 tabular-nums text-ink-secondary">
                    {tx.itemsCount}
                  </td>
                  <td className="px-5 py-3 text-xs font-medium text-ink-secondary">
                    {tx.paymentMethod}
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant="success">{tx.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums text-ink">
                    {formatCurrency(tx.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
