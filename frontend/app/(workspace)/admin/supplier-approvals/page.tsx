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
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function SupplierApprovalsPage() {
  const w = useWrite(),
    q = useRead<
      {
        account_id: string;
        business: string;
        email_address: string;
        full_name: string;
        categories: string;
        submitted_at: string;
        status: string;
      }[]
    >("/admin/supplier-approvals", []);
  const apps = q.data.map((r) => ({
    id: r.account_id,
    company: r.business,
    email: r.email_address,
    contact: r.full_name,
    category: r.categories,
    submitted: r.submitted_at,
    status:
      r.status === "PENDING_APPROVAL"
        ? "PENDING"
        : r.status === "ACTIVE"
          ? "APPROVED"
          : r.status,
  }));
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const updateStatus = (id: string, status: string) =>
    w.send(
      "/admin/users/" + id + "/status",
      {
        status: status === "APPROVED" ? "ACTIVE" : "REJECTED",
        reason: reasons[id],
      },
      "PATCH",
    );
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Supplier Onboarding Approvals
          </h1>
          <p className="text-sm text-ink-secondary">
            Review vendor applications, tax registrations, and grant supplier
            portal access.
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {w.feedback}
        {q.feedback}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-ink-secondary">
            {q.ready
              ? `${apps.filter((app) => app.status === "PENDING").length} pending · ${apps.length} verified applications`
              : ""}
          </span>
          <Button
            variant="outline"
            disabled={q.fetching}
            onClick={() => void q.refresh()}
          >
            {q.fetching ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
        {q.ready && !apps.some((app) => app.status === "PENDING") && (
          <Card className="p-8 text-center space-y-2">
            <span
              className="material-symbols-outlined text-primary"
              aria-hidden="true"
            >
              storefront
            </span>
            <h2 className="font-semibold text-ink">
              No pending supplier applications
            </h2>
            <p className="text-sm text-ink-secondary">
              New applications appear here after suppliers verify their email.
            </p>
            <Link
              href="/admin/users"
              className="inline-block text-sm text-primary hover:underline"
            >
              View user accounts →
            </Link>
          </Card>
        )}
        {apps.map((app) => (
          <Card key={app.id} className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">
                    {app.company}
                  </h2>
                  <Badge
                    variant={
                      app.status === "APPROVED"
                        ? "success"
                        : app.status === "PENDING"
                          ? "warning"
                          : "error"
                    }
                  >
                    {app.status}
                  </Badge>
                </div>
                <p className="text-sm text-ink-secondary mt-1">
                  {app.contact} · {app.email} · {app.category}
                </p>
                <p className="font-mono text-xs text-ink-muted mt-1">
                  {app.id} · Submitted {app.submitted}
                </p>
              </div>
              {app.status === "PENDING" && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    disabled={w.busy}
                    onClick={() => updateStatus(app.id, "APPROVED")}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={w.busy || !reasons[app.id]?.trim()}
                    onClick={() => updateStatus(app.id, "REJECTED")}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
            {app.status === "PENDING" && (
              <input
                value={reasons[app.id] ?? ""}
                onChange={(e) =>
                  setReasons({ ...reasons, [app.id]: e.target.value })
                }
                placeholder="Rejection reason (required to reject)..."
                className="h-9 w-full max-w-md rounded-md border border-outline bg-surface px-3 text-xs focus:border-outline-focus focus:outline-none"
              />
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
