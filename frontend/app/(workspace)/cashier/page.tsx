import Link from "next/link";
import { MetricCard, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MOCK_TRANSACTIONS } from "@/mocks/data";
import { formatCurrency } from "@/lib/utils";

export default function CashierDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Cashier Dashboard
          </h1>
          <p className="text-sm text-ink-secondary">
            Shift active · Terminal #02 · Store #01 Downtown
          </p>
        </div>
        <Link href="/cashier/pos">
          <Button size="lg">
            <span className="material-symbols-outlined text-[18px]">point_of_sale</span>
            Start New Sale
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard label="Today's Sales" value="$4,286.50" trend="+12.4%" icon="payments" />
        <MetricCard label="Transactions" value="84" trend="+8.2%" icon="receipt_long" />
        <MetricCard label="Average Basket" value="$51.03" trend="+3.1%" icon="shopping_basket" />
        <MetricCard label="Cash in Drawer" value="$1,140.00" icon="account_balance_wallet" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-ink">Recent Transactions</h2>
          <Link href="/cashier/transactions" className="text-xs font-medium text-primary hover:underline">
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
              {MOCK_TRANSACTIONS.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface-hover/50">
                  <td className="px-5 py-3">
                    <Link
                      href={`/cashier/invoices/${tx.invoiceNumber}`}
                      className="font-mono text-xs font-medium text-primary hover:underline"
                    >
                      {tx.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">{tx.cashierName}</td>
                  <td className="px-5 py-3 tabular-nums text-ink-secondary">{tx.itemsCount}</td>
                  <td className="px-5 py-3 text-xs font-medium text-ink-secondary">{tx.paymentMethod}</td>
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
