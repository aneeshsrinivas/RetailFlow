"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const INITIAL_APPLICATIONS = [
  { id: "APP-201", company: "FreshLeaf Organics Ltd.", contact: "Nadia Gomez", email: "pending@retailflow.test", category: "Produce & Dairy", submitted: "Dec 30, 2026", status: "PENDING" as const },
  { id: "APP-200", company: "RoastCraft Distributors", contact: "Elena Martinez", email: "supplier@retailflow.test", category: "Beverages", submitted: "Dec 12, 2026", status: "APPROVED" as const },
];

export default function SupplierApprovalsPage() {
  const [apps, setApps] = useState(INITIAL_APPLICATIONS);
  const [rejectReason, setRejectReason] = useState("");

  const updateStatus = (id: string, status: "APPROVED" | "REJECTED") => {
    setApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } as typeof a : a))
    );
    setRejectReason("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Supplier Onboarding Approvals
          </h1>
          <p className="text-sm text-ink-secondary">
            Review vendor applications, tax registrations, and grant supplier portal access.
          </p>
        </div>
        <Link href="/admin">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {apps.map((app) => (
          <Card key={app.id} className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">{app.company}</h2>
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
                  <Button size="sm" onClick={() => updateStatus(app.id, "APPROVED")}>
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={!rejectReason.trim()}
                    onClick={() => updateStatus(app.id, "REJECTED")}
                  >
                    Reject
                  </Button>
                </div>
              )}
            </div>
            {app.status === "PENDING" && (
              <input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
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
