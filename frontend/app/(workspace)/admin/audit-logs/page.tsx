import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const LOGS = [
  { id: "AUD-904", timestamp: "Dec 31, 2026 · 10:42 AM", actor: "Sarah Lin (ADMIN)", action: "SUPPLIER_APPROVED", resource: "SUP-104", branch: "ORG", outcome: "SUCCESS" },
  { id: "AUD-903", timestamp: "Dec 31, 2026 · 09:15 AM", actor: "Sarah Lin (ADMIN)", action: "TAX_RULE_UPDATED", resource: "TAX-GST-05", branch: "STR-02", outcome: "SUCCESS" },
  { id: "AUD-902", timestamp: "Dec 31, 2026 · 08:30 AM", actor: "David Ross (MANAGER)", action: "INVENTORY_ADJUSTED", resource: "COF-ESP-001", branch: "STR-01", outcome: "SUCCESS" },
  { id: "AUD-901", timestamp: "Dec 30, 2026 · 06:04 PM", actor: "System", action: "ACCOUNT_SUSPENDED", resource: "suspended@retailflow.test", branch: "ORG", outcome: "WARNING" },
];

export default function AuditLogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Audit & Activity Logs
        </h1>
        <p className="text-sm text-ink-secondary">
          Read-only record of security, access control, and operational events across the organization.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-subtle bg-surface-variant text-xs font-medium text-ink-muted">
              <tr>
                <th className="px-5 py-3">Event ID</th>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">Branch</th>
                <th className="px-5 py-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {LOGS.map((l) => (
                <tr key={l.id} className="hover:bg-surface-hover/50">
                  <td className="px-5 py-3 font-mono text-xs text-primary">{l.id}</td>
                  <td className="px-5 py-3 text-xs tabular-nums text-ink-muted">{l.timestamp}</td>
                  <td className="px-5 py-3 text-ink">{l.actor}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-secondary">{l.action}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-muted">{l.resource}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-muted">{l.branch}</td>
                  <td className="px-5 py-3">
                    <Badge variant={l.outcome === "SUCCESS" ? "success" : "warning"}>{l.outcome}</Badge>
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
