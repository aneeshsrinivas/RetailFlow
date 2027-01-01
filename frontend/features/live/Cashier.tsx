"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/stores/useCartStore";

import {
  Grid,
  Entry,
  useWrite,
  useScope,
  useRead,
  Sales,
  Sale,
  ProductRow,
  input,
  today,
} from "./shared";

type Invoice = {
  sale: Sale;
  items: {
    name: string;
    price: number;
    quantity: number;
    tax: number;
    discount: number;
    total: number;
  }[];
};
export default function Cashier({ id }: { id: string }) {
  const { cashier, formatCurrency } = useScope(),
    router = useRouter(),
    params = useParams();
  const { items, clearCart, getTotals, saleId } = useCartStore();
  const [day, setDay] = useState(today),
    [q, setQ] = useState("");
  const w = useWrite();
  const products = useRead<ProductRow[]>(
    id === "C03" ? cashier + "/products" : "",
    [],
  );
  const sales = useRead<Sales>(
    ["C07", "C08"].includes(id) && day ? cashier + "/sales?day=" + day : "",
    { transactions: [], summary: [] },
  );
  const invoice = useRead<Invoice | null>(
    id === "C05" || id === "C06"
      ? "/cashier/invoices/" + (params.invoiceId || params.paymentId)
      : "",
    null,
  );
  return (
    <>
      {w.feedback}
      {products.feedback}
      {sales.feedback}
      {invoice.feedback}
      {id === "C03" && (
        <>
          <input
            className={input}
            value={q}
            placeholder="Search barcode, SKU or name"
            onChange={(e) => setQ(e.target.value)}
          />
          <Grid
            rows={products.data.filter((p) =>
              [p.name, p.sku, p.barcode]
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase()),
            )}
            columns={[
              "sku",
              "name",
              "barcode",
              "stock",
              "price",
              "discount_percent",
            ]}
          />
          <Entry
            fields={[["message", "Issue for store manager"]]}
            label="Notify manager"
            busy={w.busy}
            submit={(v) =>
              w.send(
                cashier + "/issues?message=" + encodeURIComponent(v.message),
              )
            }
          />
        </>
      )}
      {id === "C04" && (
        <>
          <Grid
            rows={items.map((i) => ({
              name: i.product.name,
              quantity: i.quantity,
              price: i.product.price,
            }))}
            columns={["name", "price", "quantity"]}
          />
          <Link className="text-primary" href="/cashier/pos">
            Return to register
          </Link>
          {!!items.length && (
            <Entry
              fields={[
                [
                  "payment",
                  "Confirmed payment method",
                  [
                    ["CASH", "Cash"],
                    ["CARD", "Card"],
                    ["UPI", "UPI"],
                  ],
                ],
                ["reference", "External reference (card or UPI)", "optional"],
              ]}
              label={"Record payment · " + formatCurrency(getTotals().total)}
              busy={w.busy}
              submit={(v) =>
                w.send(
                  cashier + "/sales",
                  {
                    saleId,
                    payment: v.payment,
                    reference: v.payment === "CASH" ? null : v.reference.trim(),
                    items: items.map((i) => ({
                      productId: i.product.id,
                      quantity: i.quantity,
                    })),
                  },
                  "POST",
                  () => {
                    clearCart();
                    router.replace("/cashier/payments/" + saleId);
                  },
                )
              }
            />
          )}
        </>
      )}
      {invoice.data && (
        <>
          <Grid
            rows={[invoice.data.sale]}
            columns={["id", "payment", "subtotal", "discount", "tax", "total"]}
          />
          <Grid
            currency={invoice.data.sale.currency}
            rows={invoice.data.items}
            columns={["name", "quantity", "price", "discount", "tax", "total"]}
          />
          {id === "C05" ? (
            <Link
              className="text-primary"
              href={"/cashier/invoices/" + invoice.data.sale.id}
            >
              View receipt
            </Link>
          ) : (
            <>
              <Button onClick={() => window.print()}>Print receipt</Button>{" "}
              <a
                className="text-primary"
                href={`/api/cashier/invoices/${invoice.data.sale.id}/pdf`}
                download
              >
                Download PDF
              </a>
            </>
          )}{" "}
          <Link className="text-primary" href="/cashier/pos">
            New sale
          </Link>
        </>
      )}
      {["C07", "C08"].includes(id) && (
        <>
          <input
            className={input}
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
          {id === "C08" && (
            <Grid
              rows={sales.data.summary}
              columns={["payment", "transactions", "total"]}
            />
          )}
          <Grid
            rows={sales.data.transactions}
            columns={["sold_at", "payment", "discount", "tax", "total"]}
            action={(r) => (
              <Link href={"/cashier/invoices/" + r.id}>Receipt</Link>
            )}
          />
        </>
      )}
    </>
  );
}
