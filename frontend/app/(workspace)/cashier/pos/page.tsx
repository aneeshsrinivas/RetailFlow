"use client";

import { useState } from "react";
import { API_CONFIG } from "@/services/api-client";
import { ProductRow, useRead, useScope } from "@/features/live/shared";
import { Product } from "@/types/domain";
import Image from "next/image";
import Link from "next/link";
import { MOCK_PRODUCTS } from "@/mocks/data";
import { useCartStore } from "@/stores/useCartStore";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function PointOfSalePage() {
  const [search, setSearch] = useState("");
  const { items, addItem, updateQuantity, removeItem, clearCart, getTotals } =
    useCartStore();
  const totals = getTotals();

  const { cashier, formatCurrency } = useScope();
  const result = useRead<ProductRow[]>(cashier + "/products", []);
  const catalog: Product[] = API_CONFIG.useMocks
    ? MOCK_PRODUCTS
    : result.data.map((p) => ({
        ...p,
        cost: 0,
        supplierId: "",
        taxRate: p.rate,
        discountPercent: p.discount_percent,
        reorderPoint: p.reorder_level,
        status: p.low_stock ? "LOW_STOCK" : "IN_STOCK",
      }));
  const filtered = catalog.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search),
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* 65% Product Discovery */}
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              Point of Sale
            </h1>
            <p className="text-sm text-ink-secondary">
              Scan barcode or tap a product to add to cart
            </p>
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const found = filtered.find((p) => p.barcode === search);
                if (found && found.stock) {
                  addItem(found);
                  setSearch("");
                }
              }
            }}
            placeholder="Search SKU, barcode, or name..."
            className="h-10 w-full sm:w-72 rounded-md border border-outline bg-surface px-3 text-sm focus:border-outline-focus focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {result.feedback}
          {!result.feedback && !filtered.length && <p>No matching products.</p>}
          {filtered.map((product) => (
            <Card
              key={product.id}
              className="p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-3">
                <div className="relative h-32 w-full rounded-md bg-surface-variant flex items-center justify-center overflow-hidden">
                  {!product.imageUrl && (
                    <span className="material-symbols-outlined text-ink-muted text-4xl">
                      inventory_2
                    </span>
                  )}
                  {product.imageUrl && (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-contain p-3 mix-blend-multiply"
                    />
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-ink-muted">
                      {product.sku}
                    </span>
                    <Badge
                      variant={
                        product.status === "IN_STOCK" ? "success" : "warning"
                      }
                    >
                      {product.stock} left
                    </Badge>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-ink">
                    {product.name}
                  </h3>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-outline-subtle">
                <span className="tabular-nums text-base font-semibold text-ink">
                  {formatCurrency(product.price)}
                </span>
                <Button
                  size="sm"
                  disabled={
                    product.stock <=
                    (items.find((i) => i.product.id === product.id)?.quantity ??
                      0)
                  }
                  onClick={() => addItem(product)}
                >
                  Add
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* 35% Active Cart */}
      <Card className="lg:col-span-4 flex flex-col h-fit lg:sticky lg:top-6">
        <div className="flex items-center justify-between border-b border-outline-subtle px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-ink">Active Cart</h2>
            <Badge variant="primary">{totals.count}</Badge>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-medium text-error hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="p-5 space-y-3 max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              No items in cart yet. Select a product to begin billing.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center justify-between gap-3 rounded-md border border-outline-subtle p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {item.product.name}
                  </p>
                  <p className="tabular-nums text-xs text-ink-muted">
                    {formatCurrency(item.product.price)} each
                    {item.product.stock - item.quantity <=
                      item.product.reorderPoint && (
                      <span className="block text-amber-800">
                        Low stock ·{" "}
                        {Math.max(0, item.product.stock - item.quantity)} left
                        after sale
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity - 1)
                    }
                    className="h-7 w-7 rounded border border-outline text-sm hover:bg-surface-hover"
                  >
                    −
                  </button>
                  <span className="w-6 text-center tabular-nums text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.product.id, item.quantity + 1)
                    }
                    className="h-7 w-7 rounded border border-outline text-sm hover:bg-surface-hover"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id)}
                    className="ml-1 text-ink-muted hover:text-error"
                    aria-label="Remove item"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      close
                    </span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-outline-subtle p-5 space-y-3 bg-surface-variant rounded-b-md">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <span>After discounts</span>
              <span className="tabular-nums">
                {formatCurrency(totals.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Tax</span>
              <span className="tabular-nums">{formatCurrency(totals.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-outline pt-2 text-base font-semibold text-ink">
              <span>Total</span>
              <span className="tabular-nums">
                {formatCurrency(totals.total)}
              </span>
            </div>
          </div>

          <Link href="/cashier/checkout" className="block">
            <Button size="lg" className="w-full" disabled={items.length === 0}>
              Proceed to Checkout
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
