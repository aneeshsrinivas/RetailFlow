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
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function StoreConfigurationPage() {
  const users = useUsers(),
    branches = useBranches(),
    w = useWrite();
  const [show, setShow] = useState(false);
  const STORES = branches.data.map((b) => ({
    ...b,
    address: b.code,
    status: b.active ? "ACTIVE" : "INACTIVE",
    manager:
      users.data.find(
        (u) => u.role === "MANAGER" && u.assignedStoreIds.includes(b.id),
      )?.fullName ?? "Unassigned",
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Store Branch Configuration
          </h1>
          <p className="text-sm text-ink-secondary">
            Manage store locations, assigned managers, and POS terminal counts.
          </p>
        </div>
        <Button onClick={() => setShow(!show)}>
          <span className="material-symbols-outlined text-[18px]">
            add_business
          </span>
          Add Branch
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {w.feedback}
        {branches.feedback}
        {(show || !STORES.length) && (
          <Entry
            fields={[
              ["code", "Branch code"],
              ["name", "Store name"],
            ]}
            label="Save branch"
            busy={w.busy}
            submit={(v) =>
              w.send("/admin/stores", { ...v, active: true }, "POST", () =>
                setShow(false),
              )
            }
          />
        )}
        {STORES.map((s) => (
          <Card key={s.id} className="p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-primary font-medium">
                  {s.id}
                </p>
                <h2 className="text-lg font-semibold text-ink">{s.name}</h2>
                <p className="text-sm text-ink-secondary mt-0.5">{s.address}</p>
              </div>
              <Badge variant="success">{s.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outline-subtle text-sm">
              <div>
                <p className="text-xs text-ink-muted">Assigned Manager</p>
                <p className="font-medium text-ink">{s.manager}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">POS Terminals</p>
                <p className="font-medium tabular-nums text-ink">
                  {s.terminals} active
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              disabled={w.busy}
              onClick={() => {
                const code = prompt("Register code");
                if (code)
                  w.send(
                    "/admin/stores/" +
                      s.id +
                      "/registers/" +
                      encodeURIComponent(code) +
                      "?active=true",
                    undefined,
                    "PUT",
                  );
              }}
            >
              Add register
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
