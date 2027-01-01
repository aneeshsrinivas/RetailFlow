"use client";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, Suspense } from "react";
import { Button } from "@/components/ui/Button";
import {
  Grid,
  Order,
  Vendor,
  Entry,
  useScope,
  useRead,
  useWrite,
  ProductRow,
} from "./shared";
type Contact = {
  address: string;
  business: string;
  phone: string;
  categories: string;
};
type Offer = { sku: string; name: string; price: number; available: boolean };
export default function Orders({ id }: { id: string }) {
  return (
    <Suspense fallback={<p>Loading orders…</p>}>
      <Content id={id} />
    </Suspense>
  );
}
function Content({ id }: { id: string }) {
  const { manager, user } = useScope(),
    w = useWrite(),
    router = useRouter(),
    { orderId, supplierId } = useParams(),
    search = useSearchParams();
  const vendor = user?.role === "SUPPLIER";
  const base = vendor ? "/supplier/orders" : manager + "/orders";
  const list = useRead<Order[]>(base, []);
  const vendors = useRead<Vendor[]>(vendor ? "" : "/manager/suppliers", []);
  const products = useRead<ProductRow[]>(
    id === "M13" ? manager + "/products" : "",
    [],
  );
  const profile = useRead<Contact | null>(
    id === "S06" ? "/supplier/profile" : "",
    null,
  );
  const offers = useRead<Offer[]>(
    id === "S05"
      ? "/supplier/products"
      : supplierId
        ? "/manager/suppliers/" + supplierId + "/products"
        : "",
    [],
  );
  const contacts = useRead<
    { supplier_id: string; contact_name: string; phone: string }[]
  >(id === "M11" ? manager + "/contacts" : "", []);
  const contact = contacts.data.find((r) => r.supplier_id === supplierId);
  const [history, setHistory] = useState(false);
  const [receipt, setReceipt] = useState(() => crypto.randomUUID());
  const orders = list.data.filter(
    (o) =>
      (id !== "S04" ||
        ["RECEIVED", "REJECTED"].includes(o.state) === history) &&
      (!orderId || o.id === orderId) &&
      (!supplierId || o.supplier === supplierId),
  );
  const receivable = orders.filter(
    (o) =>
      ["DISPATCHED", "DELIVERED", "PARTIAL"].includes(o.state) &&
      o.received < o.quantity,
  );
  const c = profile.data;
  const next: Record<string, string[]> = {
    SENT: ["ACCEPTED", "REJECTED"],
    ACCEPTED: ["DISPATCHED"],
    DISPATCHED: ["DELIVERED"],
  };
  return (
    <>
      {w.feedback}
      {list.feedback}
      {vendors.feedback}
      {products.feedback}
      {profile.feedback}
      {offers.feedback}
      {id === "S04" && (
        <div className="flex gap-2">
          <Button
            variant={history ? "outline" : "primary"}
            onClick={() => setHistory(false)}
          >
            Active deliveries
          </Button>
          <Button
            variant={history ? "primary" : "outline"}
            onClick={() => setHistory(true)}
          >
            Supply history
          </Button>
        </div>
      )}
      {id === "S04" && !orders.length && !list.feedback && (
        <p>
          {history
            ? "No completed or rejected orders yet."
            : "No deliveries in progress."}
        </p>
      )}
      {contacts.feedback}
      {id === "M11" &&
        vendors.data.some((v) => v.id === supplierId) &&
        !contacts.feedback && (
          <Entry
            key={JSON.stringify(contact)}
            label="Save branch contact"
            fields={[
              ["name", "Local supplier contact", "text", contact?.contact_name],
              ["phone", "Contact phone", "text", contact?.phone],
            ]}
            busy={w.busy}
            submit={(v) =>
              w.send(manager + "/contacts/" + supplierId, v, "PUT")
            }
          />
        )}
      {["M10", "M11"].includes(id) && (
        <Grid
          rows={vendors.data.filter((r) => !supplierId || r.id === supplierId)}
          columns={["business", "email_address", "phone", "categories"]}
          action={(r) => (
            <Link href={"/manager/suppliers/" + r.id}>Details</Link>
          )}
        />
      )}
      {id === "M13" && !products.feedback && !vendors.feedback && (
        <Entry
          label="Send order"
          busy={w.busy}
          fields={[
            [
              "supplierId",
              "Supplier",
              vendors.data.map((r) => [r.id, r.business]),
            ],
            [
              "productId",
              "Product",
              products.data.map((r) => [r.id, r.name]),
              search.get("product") ?? "",
            ],
            ["quantity", "Quantity", "number", search.get("units") ?? ""],
            ["unitCost", "Unit cost", "number"],
          ]}
          submit={(v) =>
            w.send(
              base,
              {
                supplierId: v.supplierId,
                items: [
                  {
                    productId: v.productId,
                    quantity: +v.quantity,
                    unitCost: +v.unitCost,
                  },
                ],
              },
              "POST",
              () => router.push("/manager/purchase-orders"),
            )
          }
        />
      )}
      {id === "M15" && receivable.length > 0 && (
        <Entry
          label="Receive goods"
          busy={w.busy}
          fields={[
            [
              "productId",
              "Order line",
              receivable.map((r) => [
                r.product_id,
                r.name + " · " + (r.quantity - r.received) + " outstanding",
              ]),
            ],
            ["accepted", "Accepted", "number"],
            ["damaged", "Damaged", "number", 0],
            ["note", "Note", "optional"],
          ]}
          submit={(v) =>
            w.send(
              base + "/" + orderId + "/receive",
              {
                ...v,
                accepted: +v.accepted,
                damaged: +v.damaged,
                receiptId: receipt,
              },
              "POST",
              () => {
                setReceipt(crypto.randomUUID());
                router.push("/manager/purchase-orders/" + orderId);
              },
            )
          }
        />
      )}
      {id === "S06" && c && (
        <Entry
          fields={[
            ["phone", "Phone", "text", c.phone],
            ["address", "Address", "text", c.address],
            ["categories", "Categories", "text", c.categories],
          ]}
          busy={w.busy}
          label={"Update " + c.business}
          submit={(v) => w.send("/supplier/profile", v, "PATCH")}
        />
      )}
      {id === "S05" && (
        <Entry
          fields={[
            ["sku", "SKU"],
            ["name", "Product name"],
            ["price", "Unit price", "number"],
            [
              "available",
              "Availability",
              [
                ["yes", "Available"],
                ["no", "Unavailable"],
              ],
            ],
          ]}
          label="Save offering"
          busy={w.busy}
          submit={(v) =>
            w.send(
              "/supplier/products",
              { ...v, price: +v.price, available: v.available === "yes" },
              "PUT",
            )
          }
        />
      )}
      {["S05", "M11"].includes(id) && (
        <Grid
          rows={offers.data}
          columns={["sku", "name", "price", "available"]}
        />
      )}
      {id === "M12" && (
        <Link className="text-primary" href="/manager/purchase-orders/new">
          Create purchase order
        </Link>
      )}
      {!["S05", "S06", "M10"].includes(id) && (
        <Grid
          rows={orders}
          columns={[
            "id",
            "name",
            "state",
            "quantity",
            "received",
            ...(id === "S04" ? ["updated_at" as const] : []),
            "price",
            "note",
          ]}
          action={(r) => (
            <>
              {!orderId && (
                <Link
                  href={
                    (vendor
                      ? "/supplier/orders/"
                      : "/manager/purchase-orders/") + r.id
                  }
                >
                  Details
                </Link>
              )}
              {vendor &&
                orderId &&
                next[r.state]?.map((state) => (
                  <Button
                    key={state}
                    disabled={w.busy}
                    size="sm"
                    onClick={() => {
                      const note = prompt(
                        state === "REJECTED"
                          ? "Reason for rejection"
                          : "Delivery note",
                        "",
                      );
                      if (note !== null)
                        w.send(base + "/" + r.id, { state, note }, "PATCH");
                    }}
                  >
                    {state}
                  </Button>
                ))}
              {!vendor && receivable.includes(r) && id !== "M15" && (
                <Link href={"/manager/purchase-orders/" + r.id + "/receive"}>
                  Receive
                </Link>
              )}
            </>
          )}
        />
      )}
    </>
  );
}
