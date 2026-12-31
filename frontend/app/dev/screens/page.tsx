import Link from "next/link";
import { SCREEN_REGISTRY } from "@/config/screens";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

const MODULES = ["Auth", "Cashier", "Manager", "Supplier", "Admin", "Intelligence", "Global"] as const;

export default function DevScreensDirectoryPage() {
  return (
    <div className="min-h-screen bg-background p-6 lg:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-subtle pb-6">
          <div>
            <Badge variant="primary">Development Only</Badge>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              RetailFlow Screen Directory ({SCREEN_REGISTRY.length} Screens)
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Complete traceability index mapping every Google Stitch export folder to its Next.js App Router page.
            </p>
          </div>
          <Link
            href="/cashier"
            className="text-sm font-medium text-primary hover:underline"
          >
            Open Cashier Workspace →
          </Link>
        </div>

        {MODULES.map((mod) => {
          const entries = SCREEN_REGISTRY.filter((s) => s.module === mod);
          return (
            <section key={mod} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-ink">{mod} Module</h2>
                <Badge>{entries.length}</Badge>
              </div>
              <Card className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-outline-subtle bg-surface-variant text-xs font-medium text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Screen Name</th>
                      <th className="px-4 py-3">Stitch Folder</th>
                      <th className="px-4 py-3">Route</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-subtle">
                    {entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-surface-hover/60">
                        <td className="px-4 py-3 font-mono text-xs font-medium text-primary">
                          {entry.id}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">{entry.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                          {entry.folder}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
                          {entry.route}
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-secondary">{entry.role}</td>
                        <td className="px-4 py-3">
                          <Badge variant={entry.status === "Implemented" ? "success" : "info"}>
                            {entry.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={entry.previewRoute ?? entry.route}
                            className="text-xs font-medium text-primary hover:underline"
                          >
                            Preview →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </section>
          );
        })}
      </div>
    </div>
  );
}
