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

import { ROLE_LABELS } from "@/config/roles";
import type { AccountStatus, UserRole } from "@/types/permission.types";

export default function UserManagementPage() {
  const users = useUsers();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<AccountStatus | "ALL">(
    "ALL",
  );

  const filtered = users.data.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const matchesStatus = statusFilter === "ALL" || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {users.feedback}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            User Management
          </h1>
          <p className="text-sm text-ink-secondary">
            Manage organization accounts, role assignments, and branch access.
          </p>
        </div>
        <Link href="/admin/users/invite">
          <Button>
            <span className="material-symbols-outlined text-[18px]">
              person_add
            </span>
            Invite User
          </Button>
        </Link>
      </div>

      <Card className="p-4 flex flex-col md:flex-row gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="h-9 flex-1 rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as UserRole | "ALL")}
          className="h-9 rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
        >
          <option value="ALL">All Roles</option>
          <option value="ADMIN">Administrator</option>
          <option value="MANAGER">Store Manager</option>
          <option value="CASHIER">Cashier</option>
          <option value="SUPPLIER">Supplier</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as AccountStatus | "ALL")
          }
          className="h-9 rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="REJECTED">Rejected</option>
          <option value="DEACTIVATED">Deactivated</option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-subtle bg-surface-variant text-xs font-medium text-ink-muted">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Scope</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-surface-hover/50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-primary">
                        {u.avatarInitials}
                      </span>
                      <div>
                        <p className="font-medium text-ink">{u.fullName}</p>
                        <p className="text-xs text-ink-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">
                    {ROLE_LABELS[u.role]}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-muted">
                    {u.supplierId ??
                      (u.assignedStoreIds.length > 0
                        ? u.assignedStoreIds.join(", ")
                        : "Organization")}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      variant={
                        u.status === "ACTIVE"
                          ? "success"
                          : u.status === "PENDING_APPROVAL"
                            ? "warning"
                            : u.status === "SUSPENDED"
                              ? "error"
                              : "neutral"
                      }
                    >
                      {u.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Manage →
                    </Link>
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
