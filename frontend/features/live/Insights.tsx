"use client";
import { useState } from "react";
import Intelligence from "./Intelligence";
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
export default function Insights({ id }: { id: string }) {
  const { store, user } = useScope(),
    w = useWrite();
  const [from, setFrom] = useState(month),
    [to, setTo] = useState(today);
  const branches = useRead<{ id: string; name: string; code: string }[]>(
    id.startsWith("M") ? "/intelligence/stores" : "",
    [],
  );
  const [chosen, setChosen] = useState("");
  const branch = branches.data.find((b) => b.id === chosen)?.id || store;
  const manager = "/manager/" + branch;
  const report = useRead<Report | null>(
    id.startsWith("M") && from && to
      ? manager + "/reports?from=" + from + "&to=" + to
      : "",
    null,
  );
  const products = report.data?.products ?? [];
  const selling = products.filter((p) => p.units > 0);
  const average =
    selling.reduce((total, p) => total + Number(p.units), 0) /
    Math.max(1, selling.length);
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
  if (id.startsWith("AI")) return <Intelligence id={id} />;
  return (
    <>
      {w.feedback}
      {report.feedback}
      {branches.data.length > 1 && (
        <label>
          Report store
          <select
            aria-label="Report store"
            className={input}
            value={branch}
            onChange={(e) => setChosen(e.target.value)}
          >
            {branches.data.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="flex flex-wrap gap-3">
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
        {report.data && from && to && (
          <a
            className="self-end py-2 text-primary text-sm"
            href={`/api${manager}/reports.csv?from=${from}&to=${to}`}
            download
          >
            Export CSV
          </a>
        )}
      </div>
      {id === "M18" && (
        <Entry
          key={branch}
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
          <p className="text-sm text-ink-secondary">
            Top sellers first. Fast and slow compare units sold with the average
            among selling products ({average.toFixed(1)}) for this period.
          </p>
          <Grid
            rows={products.map((p) => ({
              ...p,
              movement: !Number(p.units)
                ? "No sales"
                : p.units > average
                  ? "Fast"
                  : p.units < average
                    ? "Slow"
                    : "Average",
            }))}
            columns={["name", "units", "movement", "gross_profit"]}
          />
        </>
      )}
    </>
  );
}
