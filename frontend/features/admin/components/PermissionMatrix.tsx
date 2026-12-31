"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { ROLE_PERMISSIONS } from "@/config/permissions";
import {
  PERMISSION_CATALOG,
  PERMISSION_CATEGORIES,
} from "@/config/permission-catalog";
import { APPLICATION_ROLES, ROLE_LABELS } from "@/config/roles";
import type { UserRole } from "@/types/permission.types";

function AccessCell({
  allowed,
  scopeLabel,
}: {
  allowed: boolean;
  scopeLabel?: string;
}) {
  if (!allowed) {
    return (
      <span
        className="inline-flex items-center justify-center text-ink-muted/60"
        title="Restricted"
        aria-label="Restricted"
      >
        <span className="material-symbols-outlined text-[18px]">remove</span>
      </span>
    );
  }

  if (scopeLabel) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-primary-container px-2.5 py-0.5 text-xs font-medium text-primary-active whitespace-nowrap">
        <span className="material-symbols-outlined text-[14px]">check_circle</span>
        {scopeLabel}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-success-container px-2.5 py-0.5 text-xs font-medium text-success-foreground whitespace-nowrap"
      aria-label="Allowed"
    >
      <span className="material-symbols-outlined text-[14px]">check_circle</span>
      Allowed
    </span>
  );
}

export function PermissionMatrix() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("ALL");

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = PERMISSION_CATALOG.filter((item) => {
      const matchesCategory = category === "ALL" || item.category === category;
      const matchesSearch =
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    return PERMISSION_CATEGORIES.map((cat) => ({
      category: cat,
      items: filtered.filter((i) => i.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [search, category]);

  return (
    <div className="space-y-4">
      {/* Compact filter bar */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-ink-muted">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search permissions..."
            className="h-9 w-full rounded-md border border-outline bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-outline-focus focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="h-9 rounded-md border border-outline bg-surface px-3 text-sm text-ink focus:border-outline-focus focus:outline-none"
        >
          <option value="ALL">All categories</option>
          {PERMISSION_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </Card>

      {/* Permission Matrix Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-outline bg-surface-variant">
              <tr>
                <th className="px-5 py-3.5 text-xs font-semibold text-ink-secondary w-[36%]">
                  Capability
                </th>
                {APPLICATION_ROLES.map((role: UserRole) => (
                  <th
                    key={role}
                    className="px-4 py-3.5 text-center text-xs font-semibold text-ink-secondary"
                  >
                    {ROLE_LABELS[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {grouped.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-ink-muted"
                  >
                    No capabilities match your search criteria.
                  </td>
                </tr>
              ) : (
                grouped.map((group, idx) => (
                  <FragmentGroup
                    key={group.category}
                    index={idx + 1}
                    title={group.category}
                    items={group.items}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function FragmentGroup({
  index,
  title,
  items,
}: {
  index: number;
  title: string;
  items: typeof PERMISSION_CATALOG;
}) {
  return (
    <>
      <tr className="bg-surface-variant/70">
        <td
          colSpan={5}
          className="px-5 py-2.5 text-xs font-semibold tracking-wide text-ink"
        >
          {String(index).padStart(2, "0")}. {title}
        </td>
      </tr>
      {items.map((item) => (
        <tr key={item.id} className="hover:bg-surface-hover/40 transition-colors">
          <td className="px-5 py-3 text-sm text-ink">{item.label}</td>
          {APPLICATION_ROLES.map((role) => {
            const allowed = ROLE_PERMISSIONS[role].includes(item.id);
            const scopeLabel = item.scopeLabels?.[role];
            return (
              <td key={role} className="px-4 py-3 text-center">
                <AccessCell allowed={allowed} scopeLabel={scopeLabel} />
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
