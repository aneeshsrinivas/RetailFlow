"use client";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useState } from "react";
import {
  useScope,
  useRead,
  useWrite,
  Entry,
  ProductRow,
  Grid,
  input,
  today,
} from "./shared";
import { Button } from "@/components/ui/Button";
export default function Inventory({ id }: { id: string }) {
  const { manager } = useScope(),
    router = useRouter(),
    { productId } = useParams(),
    w = useWrite();
  const [q, setQ] = useState("");
  const path = manager + "/products";
  const products = useRead<ProductRow[]>(path, []);
  const taxes = useRead<{ id: string; name: string; rate: number }[]>(
    "/manager/taxes",
    [],
  );
  const movements = useRead<
    {
      sku: string;
      delta: number;
      balance: number;
      reason: string;
      at_time: string;
    }[]
  >(id === "M08" ? manager + "/movements" : "", []);
  const p = products.data.find((r) => r.id === productId);
  const choices: [string, string][] = products.data.map((r) => [
    r.id,
    r.sku + " · " + r.name,
  ]);
  const rows = products.data.filter(
    (r) =>
      (!productId || r.id === productId) &&
      (id !== "M09" || r.low_stock) &&
      [r.sku, r.name, r.category, r.barcode]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      {w.feedback}
      {products.feedback}
      {taxes.feedback}
      <div className="flex flex-wrap gap-5 text-primary text-sm">
        {[
          ["products/new", "Add product"],
          ["inventory/adjustments", "Adjust stock"],
          ["inventory/reorder", "Low stock"],
          ["promotions", "Promotions"],
          ["purchase-orders/new", "Order stock"],
        ].map(([path, name]) => (
          <Link key={path} href={"/manager/" + path}>
            {name}
          </Link>
        ))}
      </div>
      {id === "M06" && <Grid rows={taxes.data} columns={["name", "rate"]} />}
      {(id === "M03" || (id === "M04" && p)) && (
        <Entry
          key={p?.id}
          fields={[
            ["name", "Product name", "text", p?.name],
            ["sku", "SKU", "text", p?.sku],
            ["barcode", "Barcode", "text", p?.barcode],
            ["category", "Category", "text", p?.category],
            ["price", "Selling price", "number", p?.price],
            ["cost", "Unit cost", "number", p?.cost],
            [
              "taxId",
              "Tax rule",
              taxes.data.map((t) => [t.id, t.name + " · " + t.rate + "%"]),
              p?.tax_id,
            ],
            ["reorderLevel", "Reorder level", "number", p?.reorder_level ?? 0],
          ]}
          busy={w.busy}
          label="Save product"
          submit={(v) =>
            w.send(
              path + (p ? "/" + p.id : ""),
              {
                ...v,
                price: +v.price,
                cost: +v.cost,
                reorderLevel: +v.reorderLevel,
              },
              p ? "PUT" : "POST",
              () => router.push("/manager/products"),
            )
          }
        />
      )}
      {id === "M08" && (
        <>
          <Entry
            fields={[
              ["product", "Product", choices],
              ["delta", "Quantity change (+ or −)", "number"],
              ["reason", "Reason"],
            ]}
            label="Adjust stock"
            busy={w.busy}
            submit={(v) =>
              w.send(path + "/" + v.product + "/adjustments", {
                delta: +v.delta,
                reason: v.reason,
              })
            }
          />
          {movements.feedback}
          <Grid
            rows={movements.data}
            columns={["sku", "delta", "balance", "reason", "at_time"]}
          />
        </>
      )}
      {id === "M16" && (
        <Entry
          fields={[
            ["product", "Product", choices],
            ["percent", "Discount %", "number"],
            ["starts", "Start", "date", today()],
            ["ends", "End", "date", today()],
          ]}
          busy={w.busy}
          label="Save offer"
          submit={(v) =>
            w.send(
              path + "/" + v.product + "/promotion",
              { percent: +v.percent, starts: v.starts, ends: v.ends },
              "PUT",
            )
          }
        />
      )}
      {!["M03", "M04"].includes(id) && (
        <>
          {!productId && (
            <input
              className={input}
              placeholder="Search products or categories"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          )}
          <Grid
            rows={rows}
            columns={[
              "sku",
              "name",
              "category",
              "stock",
              "reorder_level",
              "cost",
              "price",
              "rate",
              "discount_percent",
            ]}
            action={(r) => (
              <>
                <Link href={"/manager/products/" + r.id}>Details</Link>
                <Link href={"/manager/products/" + r.id + "/edit"}>Edit</Link>
                {id === "M05" && (
                  <Button
                    variant="danger"
                    disabled={w.busy || r.stock > 0}
                    onClick={() =>
                      confirm("Archive this product?") &&
                      w.send(path + "/" + r.id, undefined, "DELETE", () =>
                        router.push("/manager/products"),
                      )
                    }
                  >
                    Archive
                  </Button>
                )}
              </>
            )}
          />
        </>
      )}
    </>
  );
}
