"use client";

import Link from "next/link";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function PendingApprovalPage() {
  const steps = [
    { label: "Application submitted", done: true },
    { label: "Under administrator review", active: true },
    { label: "Approval confirmation", done: false },
    { label: "Supplier portal access", done: false },
  ];

  return (
    <AuthShell
      title="Application Under Review"
      subtitle="Thank you for registering with RetailFlow. Our team is reviewing your supplier details."
      illustration="/illustrations/auth/approval-pending.png"
      illustrationAlt="Pending Approval"
    >
      <div className="space-y-5">
        <div className="rounded-md border border-outline-subtle bg-surface-variant p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-ink-muted">Status</span>
            <Badge variant="warning">Pending Approval</Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-secondary">Organization</span>
            <span className="font-medium text-ink">RetailFlow Enterprise</span>
          </div>
        </div>

        <ol className="space-y-3">
          {steps.map((step, i) => (
            <li key={step.label} className="flex items-center gap-3 text-sm">
              <span
                className={
                  step.done
                    ? "flex h-6 w-6 items-center justify-center rounded-full bg-success-container text-success text-xs font-semibold"
                    : step.active
                    ? "flex h-6 w-6 items-center justify-center rounded-full bg-primary-container text-primary text-xs font-semibold"
                    : "flex h-6 w-6 items-center justify-center rounded-full bg-surface-hover text-ink-muted text-xs font-semibold"
                }
              >
                {step.done ? "✓" : i + 1}
              </span>
              <span className={step.done || step.active ? "font-medium text-ink" : "text-ink-muted"}>
                {step.label}
              </span>
            </li>
          ))}
        </ol>

        <div className="pt-2 flex flex-col gap-2">
          <Link href="/login">
            <Button variant="outline" className="w-full">
              Return to Sign In
            </Button>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
