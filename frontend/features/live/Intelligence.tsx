"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  Grid,
  input,
  useRead,
  useScope,
  useWrite,
  type Vendor,
  today,
} from "./shared";

type Store = { id: string; name: string; code: string };
type Row = {
  id: string;
  name: string;
  model: string;
  last_week: number;
  next_week: number | null;
  price: number;
  pricing_advice: string;
  stock: number;
  incoming: number;
  suggested_units: number;
  weekday_demand: number;
  previous_weekly_mean: number;
};
type Metric = { mae: number; rmse: number; weeks: number };
type Performance = {
  id: string;
  history_weeks: number;
  holdout?: Metric;
  validation?: Record<string, Metric>;
};
type Season = {
  product_id: string;
  month: string;
  weekday: number;
  units: number;
};
type Decision = {
  id: string;
  name: string;
  as_of: string;
  kind: "PRICE" | "RESTOCK" | null;
  price: number;
  cost: number;
  suggested: number;
  state: string;
  fresh: boolean;
  reason?: string;
  order_id?: string;
  units: number | null;
};
const endpoints: Record<string, string> = {
  AI01: "forecast",
  AI02: "forecast",
  AI03: "pricing",
  AI04: "restock",
};
const label = (v: string) => v.replaceAll("_", " ").toLowerCase();
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Intelligence({ id }: { id: string }) {
  const { store, user } = useScope();
  const branches = useRead<Store[]>("/intelligence/stores", []);
  const [chosen, choose] = useState("");
  const selected =
    branches.data.find((b) => b.id === chosen) ??
    branches.data.find((b) => b.code === "SIM-365") ??
    branches.data.find((b) => b.id === store) ??
    branches.data[0];
  return (
    <>
      {branches.feedback}
      {selected ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium">
              Store
              <select
                className={input}
                aria-label="Store"
                value={selected.id}
                onChange={(e) => choose(e.target.value)}
              >
                {branches.data.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            {selected.code === "SIM-365" && (
              <span className="text-xs text-ink-muted">
                Synthetic sales · demonstration only
              </span>
            )}
            {user?.role === "ADMIN" && (
              <a
                className="ml-auto text-sm text-primary"
                href={`/api/admin/${selected.id}/reports.csv?from=${new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10)}&to=${today()}`}
                download
              >
                Export annual CSV
              </a>
            )}
          </div>
          <Analysis key={selected.id + id} id={id} store={selected.id} />
        </>
      ) : (
        branches.ready && <p>No active stores assigned.</p>
      )}
    </>
  );
}

function Bars({ values }: { values: [string, number][] }) {
  const max = Math.max(1, ...values.map((v) => v[1]));
  return (
    <div className="space-y-2">
      {values.map(([key, n]) => (
        <div key={key} className="flex gap-3 items-center text-sm">
          <span className="w-24">{key}</span>
          <div className="h-2 flex-1 rounded bg-surface-variant">
            <div
              className="rounded bg-primary h-full"
              style={{ width: (n / max) * 100 + "%" }}
            />
          </div>
          <span className="tabular-nums">{n} units</span>
        </div>
      ))}
    </div>
  );
}

function Analysis({ store, id }: { store: string; id: string }) {
  const { store: current, user } = useScope();
  const operational = user?.role === "MANAGER" && store === current;
  const base = "/intelligence/" + store;
  const forecast = useRead<Row[]>(base + "/" + endpoints[id], []);
  const scores = useRead<Performance[]>(
    id === "AI01" ? base + "/performance" : "",
    [],
  );
  const seasons = useRead<Season[]>(
    id === "AI02" ? base + "/seasonality" : "",
    [],
  );
  const [selected, select] = useState("");
  const row = forecast.data.find((r) => r.id === selected) ?? forecast.data[0];
  const score = scores.data.find((r) => r.id === row?.id);
  const periods = seasons.data.filter((r) => r.product_id === row?.id);
  const months = new Map<string, number>();
  for (const d of periods) {
    const m = d.month.slice(0, 7);
    months.set(m, (months.get(m) ?? 0) + d.units);
  }
  const weekly = id === "AI01";
  const overview = weekly || id === "AI02";
  return (
    <>
      {forecast.feedback}
      {scores.feedback}
      {seasons.feedback}
      {row && overview && (
        <Card className="space-y-4 p-5">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 id="analysis-top" className="font-semibold">
              {weekly ? "Weekly demand" : "Seasonal sales"}
            </h2>
            <select
              className={input}
              aria-label="Product"
              value={row.id}
              onChange={(e) => select(e.target.value)}
            >
              {forecast.data.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          {weekly ? (
            <>
              {row.next_week === null ? (
                <p>Waiting for completed sales days.</p>
              ) : (
                <Bars
                  values={[
                    ["Last week", row.last_week],
                    ["Next week", row.next_week],
                  ]}
                />
              )}
              <p className="text-sm text-ink-secondary capitalize">
                {label(row.model)} · {score?.history_weeks ?? 0} weeks of
                history
              </p>
              {score?.holdout ? (
                <>
                  <p className="text-sm">
                    Last {score.holdout.weeks} weeks · MAE{" "}
                    {score.holdout.mae.toFixed(2)} units · RMSE{" "}
                    {score.holdout.rmse.toFixed(2)} units
                  </p>
                  <details>
                    <summary className="cursor-pointer text-primary text-sm">
                      Compare models
                    </summary>
                    <Grid
                      rows={Object.entries(score.validation ?? {}).map(
                        ([model, m]) => ({
                          model: label(model),
                          mae: m.mae.toFixed(2),
                          rmse: m.rmse.toFixed(2),
                          validation_weeks: m.weeks,
                        }),
                      )}
                      columns={["model", "mae", "rmse", "validation_weeks"]}
                    />
                  </details>
                </>
              ) : (
                <p className="text-sm text-ink-muted">
                  Model evaluation needs at least 16 weeks of history.
                </p>
              )}
            </>
          ) : periods.length ? (
            <>
              <p className="text-sm text-ink-muted">
                Units sold by weekday across the available history
              </p>
              <Bars
                values={days.map((day, i) => [
                  day,
                  periods
                    .filter((d) => d.weekday === i + 1)
                    .reduce((sum, d) => sum + d.units, 0),
                ])}
              />
              <details>
                <summary className="cursor-pointer text-primary text-sm">
                  Monthly totals
                </summary>
                <Bars values={Array.from(months)} />
              </details>
            </>
          ) : (
            <p>No completed sales days for this product.</p>
          )}
        </Card>
      )}
      {forecast.ready && (
        <Grid
          rows={forecast.data.map((r) => ({
            ...r,
            model: r.model ? label(r.model) : "",
            pricing_advice: r.pricing_advice ? label(r.pricing_advice) : "",
          }))}
          columns={
            weekly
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
            overview || operational
              ? (r) => (
                  <>
                    {overview && (
                      <button
                        onClick={() => {
                          select(r.id);
                          document
                            .getElementById("analysis-top")
                            ?.scrollIntoView();
                        }}
                      >
                        Inspect
                      </button>
                    )}
                    {operational && (
                      <a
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
                        {id === "AI04"
                          ? "Draft order"
                          : id === "AI03"
                            ? "Edit"
                            : "Details"}
                      </a>
                    )}
                  </>
                )
              : undefined
          }
        />
      )}
      {forecast.ready && (
        <Decisions
          base={base}
          kind={id === "AI03" ? "PRICE" : id === "AI04" ? "RESTOCK" : null}
        />
      )}
    </>
  );
}

function Decisions({ base, kind }: { base: string; kind: Decision["kind"] }) {
  const { user, formatCurrency } = useScope();
  const manager = user?.role === "MANAGER";
  const history = useRead<Decision[]>(base + "/history?limit=1000", []);
  const w = useWrite();
  const [chosen, setChosen] = useState("");
  const [reason, setReason] = useState("");
  const [supplier, setSupplier] = useState("");
  const vendors = useRead<Vendor[]>(
    manager && kind === "RESTOCK" ? "/manager/suppliers" : "",
    [],
  );
  const rows = history.data.filter((r) => !kind || r.kind === kind);
  const selected = rows.find(
    (r) =>
      r.id === chosen && r.fresh && ["APPROVED", "PENDING"].includes(r.state),
  );
  function review(r: Decision) {
    setChosen(r.id);
    setReason("");
    setSupplier("");
  }
  function send(action: string) {
    if (!selected) return;
    w.send(
      base + "/recommendations/" + selected.id + "/" + action,
      {
        supplierId: supplier || null,
        reason: action === "reject" ? reason.trim() : null,
      },
      "POST",
      () => setChosen(""),
    );
  }
  return (
    <div id="review-top" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Recommendation history</h2>
        {manager && (
          <Button
            disabled={w.busy}
            onClick={() => w.send(base + "/recommendations", {})}
          >
            Generate daily recommendations
          </Button>
        )}
      </div>
      {w.feedback}
      {history.feedback}
      {vendors.feedback}
      {manager && kind && selected && (
        <Card className="p-5 space-y-3">
          <h3 className="font-semibold">
            {selected.name} · {label(selected.state)}
          </h3>
          {kind === "PRICE" ? (
            <p>
              Apply a 5% markdown from {formatCurrency(selected.price)} to{" "}
              {formatCurrency(
                Math.round((Math.round(selected.price * 100) * 95) / 100) / 100,
              )}
              .
            </p>
          ) : (
            <p>
              Order {selected.suggested} units at{" "}
              {formatCurrency(selected.cost)} each.
            </p>
          )}
          {selected.state === "APPROVED" && kind === "RESTOCK" && (
            <select
              className={input}
              aria-label="Supplier"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            >
              <option value="">Choose supplier</option>
              {vendors.data.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.business}
                </option>
              ))}
            </select>
          )}
          <input
            className={input}
            placeholder="Reason required for rejection"
            value={reason}
            maxLength={500}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex gap-2 flex-wrap">
            {selected.state === "PENDING" ? (
              <Button disabled={w.busy} onClick={() => send("approve")}>
                Approve
              </Button>
            ) : (
              <Button
                disabled={w.busy || (kind === "RESTOCK" && !supplier)}
                onClick={() => {
                  if (
                    window.confirm(
                      kind === "RESTOCK"
                        ? "Send this purchase order now?"
                        : "Change this selling price now?",
                    )
                  )
                    send("apply");
                }}
              >
                {kind === "PRICE" ? "Apply price" : "Send purchase order"}
              </Button>
            )}
            <Button
              disabled={w.busy || !reason.trim()}
              variant="danger"
              onClick={() => send("reject")}
            >
              Reject
            </Button>
            <Button variant="outline" onClick={() => setChosen("")}>
              Cancel
            </Button>
          </div>
        </Card>
      )}
      {history.ready && (
        <Grid
          rows={rows.map((r) => ({
            ...r,
            proposal:
              r.kind === "PRICE"
                ? "5% markdown"
                : r.kind === "RESTOCK"
                  ? r.suggested + " units"
                  : "Observation",
            status:
              !r.fresh && ["APPROVED", "PENDING"].includes(r.state)
                ? "expired"
                : label(r.state),
            details: r.reason || r.order_id || "—",
          }))}
          columns={["as_of", "name", "proposal", "status", "details"]}
          action={
            manager && kind
              ? (r) =>
                  r.fresh &&
                  ["PENDING", "APPROVED"].includes(r.state) && (
                    <button
                      disabled={w.busy}
                      onClick={() => {
                        review(r);
                        document.getElementById("review-top")?.scrollIntoView();
                      }}
                    >
                      Review
                    </button>
                  )
              : undefined
          }
        />
      )}
    </div>
  );
}
