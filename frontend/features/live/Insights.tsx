"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Grid,
  useRead,
  useScope,
  useWrite,
  Entry,
  Report,
  input,
  month,
  today,
} from "./shared";
import { Button } from "@/components/ui/Button";
type Forecast = {
  id: string;
  name: string;
  model: string;
  last_week: number;
  next_week: number;
  weekday_demand: number;
  previous_weekly_mean: number;
  price: number;
  pricing_advice: string;
  stock: number;
  incoming: number;
  suggested_units: number;
};
export default function Insights({ id }: { id: string }) {
  const { manager, user, store } = useScope(),
    w = useWrite();
  const [from, setFrom] = useState(month),
    [to, setTo] = useState(today),
    [branch, setBranch] = useState("");
  const ai = id.startsWith("AI"),
    admin = user?.role === "ADMIN";
  const branches = useRead<{ id: string; name: string; active: boolean }[]>(
    admin && ai ? "/admin/stores" : "",
    [],
  );
  const active = admin
    ? branch || branches.data.find((r) => r.active)?.id
    : store;
  const forecast = useRead<Forecast[]>(
    ai && active ? "/intelligence/" + active : "",
    [],
  );
  const report = useRead<Report | null>(
    id.startsWith("M") && from && to
      ? manager + "/reports?from=" + from + "&to=" + to
      : "",
    null,
  );
  const notifications = useRead<
    { id: string; created_at: string; message: string; read_at: string }[]
  >(id === "G01" ? "/notifications" : "", []);
  if (id === "G02")
    return user ? (
      <Grid
        rows={[user]}
        columns={["fullName", "email", "role", "status", "sessionExpiresAt"]}
      />
    ) : null;
  if (id === "G01")
    return (
      <>
        {w.feedback}
        {notifications.feedback}
        <Grid
          rows={notifications.data}
          columns={["created_at", "message", "read_at"]}
          action={(r) =>
            !r.read_at && (
              <Button
                size="sm"
                disabled={w.busy}
                onClick={() =>
                  w.send("/notifications/" + r.id, undefined, "PATCH")
                }
              >
                Mark read
              </Button>
            )
          }
        />
      </>
    );
  if (ai)
    return (
      <>
        {branches.feedback}
        {forecast.feedback}
        {admin && (
          <select
            aria-label="Store"
            value={active || ""}
            onChange={(e) => setBranch(e.target.value)}
            className={input}
          >
            {branches.data
              .filter((r) => r.active)
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
          </select>
        )}
        <Grid
          rows={forecast.data}
          columns={
            id === "AI01"
              ? ["name", "model", "last_week", "next_week"]
              : id === "AI02"
                ? [
                    "name",
                    "weekday_demand",
                    "last_week",
                    "previous_weekly_mean",
                  ]
                : id === "AI03"
                  ? ["name", "price", "pricing_advice"]
                  : [
                      "name",
                      "stock",
                      "incoming",
                      "next_week",
                      "suggested_units",
                    ]
          }
          action={
            admin
              ? undefined
              : (r) => (
                  <Link
                    href={
                      id === "AI04"
                        ? "/manager/purchase-orders/new?product=" +
                          r.id +
                          "&units=" +
                          r.suggested_units
                        : "/manager/products/" +
                          r.id +
                          (id === "AI03" ? "/edit" : "")
                    }
                  >
                    Review
                  </Link>
                )
          }
        />
      </>
    );
  return (
    <>
      {w.feedback}
      {report.feedback}
      <div className="flex gap-3">
        <label>
          From
          <input
            type="date"
            className={input}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            className={input}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
      </div>
      {id === "M18" && (
        <Entry
          label="Record expense"
          busy={w.busy}
          fields={[
            ["amount", "Amount", "number"],
            ["details", "Details"],
            ["incurred", "Date", "date", today()],
          ]}
          submit={(v) =>
            w.send(manager + "/expenses", { ...v, amount: +v.amount })
          }
        />
      )}
      {report.data && (
        <>
          <Grid
            rows={[report.data.totals]}
            columns={[
              "revenue",
              "cogs",
              "gross_profit",
              "expenses",
              "operating_profit",
            ]}
          />
          <Grid
            rows={report.data.daily}
            columns={["day", "sales", "revenue", "tax", "collected"]}
          />
          <Grid
            rows={report.data.products}
            columns={["name", "units", "gross_profit"]}
          />
        </>
      )}
    </>
  );
}
