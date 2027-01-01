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
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

import { ROLE_LABELS } from "@/config/roles";
import { ROLE_PERMISSIONS } from "@/config/permissions";
import { PERMISSION_CATALOG } from "@/config/permission-catalog";
import type { AccountStatus } from "@/types/permission.types";

export default function UserDetailsPage() {
  const users = useUsers(),
    w = useWrite(),
    branches = useBranches();
  const params = useParams<{ userId: string }>();
  const user = users.data.find((u) => u.id === params.userId);
  if (users.feedback) return users.feedback;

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

  const effectiveStatus = user.status;
  const effectivePermissions = ROLE_PERMISSIONS[user.role];
  const readablePermissions = PERMISSION_CATALOG.filter((item) =>
    effectivePermissions.includes(item.id),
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
                {user.supplierId ??
                  (user.assignedStoreIds.length > 0
                    ? user.assignedStoreIds.join(", ")
                    : "Organization")}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">User ID</dt>
              <dd className="font-mono text-xs text-ink-muted">{user.id}</dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-outline-subtle space-y-2">
            {w.feedback}
            {effectiveStatus === "INVITED" && (
              <>
                <Button
                  disabled={w.busy}
                  onClick={() =>
                    w.send("/admin/invitations/" + user.id + "/resend")
                  }
                >
                  Resend
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    w.send("/admin/invitations/" + user.id, undefined, "DELETE")
                  }
                >
                  Revoke
                </Button>
              </>
            )}
            {user.role !== "ADMIN" &&
              ["ACTIVE", "SUSPENDED"].includes(effectiveStatus) &&
              (effectiveStatus === "ACTIVE" ? (
                <Button
                  variant="danger"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    const reason = prompt("Reason for suspension");
                    if (reason)
                      w.send(
                        "/admin/users/" + user.id + "/status",
                        { status: "SUSPENDED", reason },
                        "PATCH",
                      );
                  }}
                >
                  Suspend Account
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() =>
                    w.send(
                      "/admin/users/" + user.id + "/status",
                      { status: "ACTIVE" },
                      "PATCH",
                    )
                  }
                >
                  Restore Account
                </Button>
              ))}
            {user.role !== "ADMIN" &&
              ["ACTIVE", "SUSPENDED"].includes(effectiveStatus) && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={w.busy}
                  onClick={() => {
                    if (
                      confirm(
                        "Permanently deactivate " +
                          user.email +
                          "? Sign-in will be blocked. Sales and audit records will be retained.",
                      )
                    )
                      w.send(
                        "/admin/users/" + user.id + "/status",
                        {
                          status: "DEACTIVATED",
                          reason: "Administrator removed access",
                        },
                        "PATCH",
                      );
                  }}
                >
                  Deactivate account
                </Button>
              )}
            {["CASHIER", "MANAGER"].includes(user.role) &&
              user.status === "ACTIVE" && (
                <Entry
                  fields={[
                    [
                      "role",
                      "Role",
                      [
                        ["CASHIER", "Cashier"],
                        ["MANAGER", "Manager"],
                      ],
                      user.role,
                    ],
                    [
                      "storeId",
                      "Store",
                      branches.data
                        .filter((b) => b.active)
                        .map((b) => [b.id, b.name]),
                      user.assignedStoreIds[0],
                    ],
                  ]}
                  busy={w.busy}
                  label="Assign"
                  submit={(v) =>
                    w.send(
                      "/admin/users/" + user.id + "/assignment",
                      v,
                      "PATCH",
                    )
                  }
                />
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
