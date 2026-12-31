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
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { UserRole } from "@/types/permission.types";

export default function InviteUserPage() {
  const branches = useBranches(),
    w = useWrite();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("CASHIER");
  const [storeId, setStoreId] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    w.send(
      "/admin/invitations",
      { email, fullName, role, storeId },
      "POST",
      () => setSent(true),
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Invite User
          </h1>
          <p className="text-sm text-ink-secondary">
            Send a role-scoped invitation to onboard new team members.
          </p>
        </div>
        <Link href="/admin/users">
          <Button variant="outline">Back to Users</Button>
        </Link>
      </div>

      {sent ? (
        <Card className="p-6 space-y-4">
          <Badge variant="success">Invitation Queued</Badge>
          <h2 className="text-lg font-semibold text-ink">
            Invitation ready for {fullName || email}
          </h2>
          <p className="text-sm text-ink-secondary">
            Assigned role: <span className="font-medium text-ink">{role}</span>
            {role !== "SUPPLIER" && role !== "ADMIN"
              ? ` · Store: ${storeId}`
              : ""}
          </p>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setSent(false);
                setEmail("");
                setFullName("");
              }}
            >
              Invite Another User
            </Button>
            <Link href="/admin/users">
              <Button variant="outline">View User Directory</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {w.feedback}
            {branches.feedback}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="fullName"
                  className="text-sm font-medium text-ink"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Blake"
                  className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="inviteEmail"
                  className="text-sm font-medium text-ink"
                >
                  Work Email
                </label>
                <input
                  id="inviteEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@retailflow.test"
                  className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="role" className="text-sm font-medium text-ink">
                  Assigned Role
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
                >
                  <option value="MANAGER">Store Manager</option>
                  <option value="CASHIER">Cashier</option>
                </select>
              </div>
              {(role === "MANAGER" || role === "CASHIER") && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="store"
                    className="text-sm font-medium text-ink"
                  >
                    Assigned Branch
                  </label>
                  <select
                    id="store"
                    required
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value)}
                    className="h-10 w-full rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
                  >
                    <option value="">Select store</option>
                    {branches.data
                      .filter((b) => b.active)
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <Link href="/admin/users">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={w.busy}>
                Send Invitation
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
