"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MOCK_AUTH_USERS } from "@/mocks/users.mock";
import { ROLE_LABELS } from "@/config/roles";
import { ROLE_PERMISSIONS } from "@/config/permissions";
import { PERMISSION_CATALOG } from "@/config/permission-catalog";
import type { AccountStatus } from "@/types/permission.types";

export default function UserDetailsPage() {
  const params = useParams<{ userId: string }>();
  const user = MOCK_AUTH_USERS.find((u) => u.id === params.userId);
  const [statusOverride, setStatusOverride] = useState<AccountStatus | null>(null);

  if (!user) {
    return (
      <Card className="p-8 text-center space-y-4">
        <h1 className="text-xl font-semibold text-ink">User not found</h1>
        <p className="text-sm text-ink-secondary">
          No user record matches the requested identifier.
        </p>
        <Link href="/admin/users">
          <Button variant="outline">Back to User Management</Button>
        </Link>
      </Card>
    );
  }

  const effectiveStatus = statusOverride ?? user.status;
  const effectivePermissions = ROLE_PERMISSIONS[user.role];
  const readablePermissions = PERMISSION_CATALOG.filter((item) =>
    effectivePermissions.includes(item.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-base font-semibold text-primary">
            {user.avatarInitials}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-ink">
                {user.fullName}
              </h1>
              <Badge
                variant={
                  effectiveStatus === "ACTIVE"
                    ? "success"
                    : effectiveStatus === "PENDING_APPROVAL"
                    ? "warning"
                    : "error"
                }
              >
                {effectiveStatus.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-sm text-ink-secondary">{user.email}</p>
          </div>
        </div>
        <Link href="/admin/users">
          <Button variant="outline">Back to Users</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Account Overview */}
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-semibold text-ink">Account Overview</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Assigned Role</dt>
              <dd className="font-medium text-ink">{ROLE_LABELS[user.role]}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Scope</dt>
              <dd className="font-mono text-xs text-ink-secondary">
                {user.supplierId ?? (user.assignedStoreIds.length > 0 ? user.assignedStoreIds.join(", ") : "Organization")}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">User ID</dt>
              <dd className="font-mono text-xs text-ink-muted">{user.id}</dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-outline-subtle space-y-2">
            {effectiveStatus === "ACTIVE" ? (
              <Button
                variant="danger"
                size="sm"
                className="w-full"
                onClick={() => setStatusOverride("SUSPENDED")}
              >
                Suspend Account
              </Button>
            ) : (
              <Button
                size="sm"
                className="w-full"
                onClick={() => setStatusOverride("ACTIVE")}
              >
                Restore Account
              </Button>
            )}
          </div>
        </Card>

        {/* Effective Role Permissions */}
        <Card className="lg:col-span-2 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-outline-subtle pb-3">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Effective Permissions
              </h2>
              <p className="text-xs text-ink-muted">
                Inherited from the predefined {ROLE_LABELS[user.role]} role.
              </p>
            </div>
            <Link
              href="/admin/roles"
              className="text-xs font-medium text-primary hover:underline"
            >
              View full matrix →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {readablePermissions.map((perm) => (
              <div
                key={perm.id}
                className="flex items-center gap-2 rounded-md border border-outline-subtle bg-surface-variant px-3 py-2 text-xs text-ink"
              >
                <span className="material-symbols-outlined text-[15px] text-success">
                  check_circle
                </span>
                <span>{perm.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
