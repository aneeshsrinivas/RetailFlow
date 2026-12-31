import Link from "next/link";
import { Card, MetricCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function PricingRecommendationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary">AI03</Badge>
            <span className="text-xs font-medium text-ink-muted">RetailFlow Workspace</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Pricing Recommendations</h1>
          <p className="mt-1 text-sm text-ink-secondary">AI-assisted margin optimization proposals for manager review.</p>
        </div>
        <Link href="/dev/screens">
          <Button variant="outline">All Screens</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard label="Status" value="Active" icon="check_circle" />
        <MetricCard label="Data Mode" value="Mock" icon="database" />
        <MetricCard label="API Ready" value="Spring" icon="api" />
      </div>

      <Card className="p-6 space-y-3">
        <h2 className="text-base font-semibold text-ink">Module View Ready</h2>
        <p className="text-sm text-ink-secondary leading-relaxed">
          This route is implemented as a strict TypeScript Next.js App Router component following the RetailFlow Enterprise Light design system. Mock data is active while the Spring Boot backend integration is prepared.
        </p>
        <div className="pt-2 flex flex-wrap gap-2">
          <Link href="/cashier"><Button size="sm" variant="outline">Cashier</Button></Link>
          <Link href="/manager"><Button size="sm" variant="outline">Manager</Button></Link>
          <Link href="/supplier"><Button size="sm" variant="outline">Supplier</Button></Link>
          <Link href="/admin"><Button size="sm" variant="outline">Admin</Button></Link>
        </div>
      </Card>
    </div>
  );
}
