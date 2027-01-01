"use client";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, API_CONFIG } from "@/services/api-client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { ReactNode } from "react";

export const today = () => new Date().toLocaleDateString("sv-SE");
export const month = () => today().slice(0, 8) + "01";
export const input =
  "rounded-md h-10 border border-outline px-3 bg-surface w-full text-sm";
export type ProductRow = {
  id: string;
  name: string;
  category: string;
  sku: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  rate: number;
  tax_id: string;
  low_stock: boolean;
  reorder_level: number;
  discount_percent: number;
};
export type Order = {
  updated_at: string;
  id: string;
  supplier: string;
  name: string;
  quantity: number;
  price: number;
  product_id: string;
  received: number;
  note: string;
  state: string;
};
export type Vendor = {
  id: string;
  business: string;
  email_address: string;
  phone: string;
  categories: string;
};
export type Sale = {
  currency?: string | null;
  id: string;
  sold_at: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment: string;
  items_count: number;
};
export type Sales = {
  transactions: Sale[];
  summary: {
    currency?: string | null;
    payment: string;
    transactions: number;
    total: number;
  }[];
};
export type Report = {
  daily: {
    day: string;
    sales: number;
    revenue: number;
    tax: number;
    collected: number;
  }[];
  products: { name: string; units: number; gross_profit: number }[];
  totals: {
    revenue: number;
    cogs: number;
    expenses: number;
    gross_profit: number;
    operating_profit: number;
  };
};
export function useScope() {
  const { user } = useAuth();
  const store = user?.activeStoreId || user?.assignedStoreIds?.[0];
  return {
    user,
    store,
    formatCurrency: (amount: number) => formatCurrency(amount, user?.currency),
    manager: "/manager/" + store,
    cashier: "/cashier/" + store,
  };
}
export function useRead<T>(path: string, initial: T) {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["retail", user?.id, path],
    enabled: !!user && !!path && !API_CONFIG.useMocks,
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
    queryFn: ({ signal }) => apiRequest<T>(path, { signal, cache: "no-store" }),
  });
  const feedback = q.error ? (
    <p role="alert" className="text-error">
      {q.error.message}
    </p>
  ) : q.isLoading ? (
    <p>Loading…</p>
  ) : null;
  return {
    data: q.data ?? initial,
    feedback,
    refresh: q.refetch,
    fetching: q.isFetching,
    ready: q.isSuccess,
  };
}
export function useWrite() {
  const client = useQueryClient();
  const m = useMutation({
    mutationFn: ({
      path,
      method,
      body,
    }: {
      path: string;
      method: string;
      body?: unknown;
    }) => {
      if (API_CONFIG.useMocks)
        throw new Error("Switch to live API mode to save.");
      return apiRequest<unknown>(path, { method, body: JSON.stringify(body) });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["retail"] }),
  });
  return {
    busy: m.isPending,
    feedback: m.error ? (
      <p role="alert" className="text-error">
        {m.error.message}
      </p>
    ) : m.isSuccess ? (
      <p role="status">Saved successfully.</p>
    ) : null,
    send: (
      path: string,
      body?: unknown,
      method = "POST",
      done?: () => void,
    ) => {
      if (!m.isPending)
        m.mutate({ path, method, body }, { onSuccess: () => done?.() });
    },
  };
}
const moneyColumns = new Set([
  "price",
  "cost",
  "subtotal",
  "discount",
  "tax",
  "total",
  "collected",
  "revenue",
  "gross_profit",
  "operating_profit",
  "cogs",
  "expenses",
]);

export function Grid<T extends object>({
  currency,
  rows,
  columns,
  action,
}: {
  currency?: string | null;
  rows: T[];
  columns: (keyof T & string)[];
  action?: (row: T) => ReactNode;
}) {
  const { user } = useAuth();
  function display(row: T, column: keyof T & string) {
    const value = row[column];
    const code = "currency" in row ? row.currency : currency;
    if (moneyColumns.has(column) && typeof value === "number") {
      if (code === null) return value.toFixed(2);
      return formatCurrency(
        value,
        typeof code === "string" ? code : user?.currency,
      );
    }
    return String(value ?? "—");
  }
  return (
    <Card className="overflow-x-auto">
      <table className="text-left text-sm w-full">
        <thead className="bg-surface-variant">
          <tr>
            {columns.map((c) => (
              <th key={c} className="p-4 capitalize font-medium">
                {c.replaceAll("_", " ")}
              </th>
            ))}
            {action && <th className="p-4">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-outline-subtle">
              {columns.map((c) => (
                <td key={c} className="p-4 tabular-nums">
                  {display(r, c)}
                </td>
              ))}
              {action && (
                <td className="p-3">
                  <div className="flex gap-3 text-primary">{action(r)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="p-5 text-ink-muted">No matching records.</p>
      )}
    </Card>
  );
}
type Field = [
  string,
  string,
  ("text" | "number" | "date" | "optional" | [string, string][])?,
  (string | number)?,
];
export function Entry({
  fields,
  label,
  busy,
  submit,
}: {
  fields: Field[];
  label: string;
  busy: boolean;
  submit: (v: Record<string, string>) => void;
}) {
  return (
    <Card className="p-5">
      <form
        className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(
            Object.fromEntries(new FormData(e.currentTarget)) as Record<
              string,
              string
            >,
          );
        }}
      >
        {fields.map(([key, title, type = "text", value]) => (
          <label className="text-sm space-y-1 font-medium" key={key}>
            <span>{title}</span>
            {Array.isArray(type) ? (
              <select
                required
                name={key}
                className={input}
                defaultValue={value ?? ""}
              >
                <option value="" disabled>
                  Select {title}
                </option>
                {type.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className={input}
                required={type !== "optional"}
                type={type === "optional" ? "text" : type}
                name={key}
                defaultValue={value}
                step={type === "number" ? "any" : undefined}
              />
            )}
          </label>
        ))}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : label}
        </Button>
      </form>
    </Card>
  );
}
