"use client";
import {
  useRead,
  useWrite,
  Entry,
  Grid,
  month,
  today,
} from "@/features/live/shared";
import { useUsers, useBranches, useLogs } from "@/features/live/admin";

import { useState } from "react";
import Link from "next/link";
import { Card, MetricCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

import { ROLE_LABELS } from "@/config/roles";

export default function AdminDashboardPage() {
  const users = useUsers(),
    branches = useBranches(),
    logs = useLogs();
  const [from, setFrom] = useState(month),
    [to, setTo] = useState(today);
  const valid = !!from && !!to && from <= to;
  const summary = useRead<
    { id: string; name: string; sales: number; revenue: number }[]
  >(valid ? "/admin/reports?from=" + from + "&to=" + to : "", []);
  function exportBranches() {
    const rows = [
      ["From", "To", "Store ID", "Branch", "Transactions", "Revenue"],
      ...summary.data.map((b) => [
        from,
        to,
        b.id,
        b.name,
        String(b.sales),
        String(b.revenue),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              (/^[\s]*[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "branch-performance-" + from + "-" + to + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const BRANCHES = branches.data.map((b) => ({
    ...b,
    status: b.active ? "ACTIVE" : "INACTIVE",
    manager:
      users.data
        .filter(
          (u) => u.role === "MANAGER" && u.assignedStoreIds.includes(b.id),
        )
        .map((u) => u.fullName)
        .join(", ") || "Unassigned",
    revenue: summary.data.find((r) => r.id === b.id)?.revenue ?? "—",
    sales: summary.data.find((r) => r.id === b.id)?.sales ?? "—",
  }));
  const AUDIT_EVENTS = logs.data.slice(0, 6);

  const activeUsers = users.data.filter((u) => u.status === "ACTIVE").length;
  const pendingApprovals = users.data.filter(
    (u) => u.status === "PENDING_APPROVAL",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Administrator Dashboard
          </h1>
          <p className="text-sm text-ink-secondary">
            Organization-wide user governance, branch health, and compliance
            overview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/supplier-approvals">
            <Button variant="outline">
              Review Approvals ({pendingApprovals})
            </Button>
          </Link>
          <Link href="/admin/users/invite">
            <Button>
              <span className="material-symbols-outlined text-[18px]">
                person_add
              </span>
              Invite User
            </Button>
          </Link>
        </div>
      </div>

      {users.feedback}
      {branches.feedback}
      {logs.feedback}
      {summary.feedback}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Total Users"
          value={String(users.data.length)}

          icon="group"
        />
        <MetricCard
          label="Active Accounts"
          value={String(activeUsers)}

          icon="verified_user"
        />
        <MetricCard
          label="Active Branches"
          value={String(BRANCHES.filter((b) => b.active).length)}

          icon="store"
        />
        <MetricCard
          label="Pending Approvals"
          value={String(pendingApprovals)}

          trendPositive={pendingApprovals === 0}
          icon="fact_check"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Branch Performance */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
            <h2 className="text-base font-semibold text-ink">
              Branch Performance
            </h2>
            <Link
              href="/admin/stores"
              className="text-xs font-medium text-primary hover:underline"
            >
              Manage branches →
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3 p-4 text-sm">
            <label>
              From{" "}
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              To{" "}
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
            <Button
              size="sm"
              variant="outline"
              disabled={!valid || !summary.ready || !summary.data.length}
              onClick={exportBranches}
            >
              Export branches CSV
            </Button>
            {!valid && <span role="alert">Choose a valid date range.</span>}
            {summary.feedback}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-variant text-xs font-medium text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Branch</th>
                  <th className="px-5 py-3">Manager</th>
                  <th className="px-5 py-3">Terminals</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Sales</th>
                  <th className="px-5 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {BRANCHES.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-hover/50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{b.name}</p>
                      <p className="font-mono text-xs text-ink-muted">{b.id}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-secondary">
                      {b.manager}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-ink-secondary">
                      {b.terminals}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="success">{b.status}</Badge>
                    </td>
                    <td className="px-5 py-3">{b.sales}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums text-ink">
                      {b.revenue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Account Status Distribution */}
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-semibold text-ink">Account Status</h2>
          <div className="space-y-3">
            {[
              {
                label: "Active",
                count: activeUsers,
                variant: "success" as const,
              },
              {
                label: "Pending Approval",
                count: pendingApprovals,
                variant: "warning" as const,
              },
              {
                label: "Suspended",
                count: users.data.filter((u) => u.status === "SUSPENDED")
                  .length,
                variant: "error" as const,
              },
              {
                label: "Rejected / Deactivated",
                count: users.data.filter(
                  (u) => u.status === "REJECTED" || u.status === "DEACTIVATED",
                ).length,
                variant: "neutral" as const,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-ink-secondary">{row.label}</span>
                <Badge variant={row.variant}>{row.count}</Badge>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-outline-subtle">
            <p className="text-xs font-medium text-ink-muted mb-2">
              Role Breakdown
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(["ADMIN", "MANAGER", "CASHIER", "SUPPLIER"] as const).map(
                (r) => (
                  <div
                    key={r}
                    className="rounded-md bg-surface-variant px-3 py-2 flex justify-between"
                  >
                    <span className="text-ink-secondary">{ROLE_LABELS[r]}</span>
                    <span className="font-semibold tabular-nums text-ink">
                      {users.data.filter((u) => u.role === r).length}
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Administrative Activity */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
          <h2 className="text-base font-semibold text-ink">
            Recent Administrative Actions
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-medium text-primary hover:underline"
          >
            View audit log →
          </Link>
        </div>
        <div className="divide-y divide-outline-subtle">
          {AUDIT_EVENTS.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 hover:bg-surface-hover/50"
            >
              <div>
                <p className="text-sm font-medium text-ink">{ev.action}</p>
                <p className="text-xs text-ink-muted">
                  <span className="font-medium text-ink-secondary">
                    {ev.actor}
                  </span>{" "}
                  · {ev.target}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  variant={
                    ev.outcome === "SUCCESS"
                      ? "success"
                      : ev.outcome === "PENDING"
                        ? "info"
                        : "warning"
                  }
                >
                  {ev.outcome}
                </Badge>
                <span className="text-xs text-ink-muted tabular-nums">
                  {ev.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
