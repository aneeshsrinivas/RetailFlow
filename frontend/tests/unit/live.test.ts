import { test, expect, beforeEach } from "bun:test";
import { useCartStore } from "@/stores/useCartStore";
import { apiRequest } from "@/services/api-client";
import type { Product } from "@/types/domain";
const product: Product = {
  id: "a",
  name: "Milk",
  sku: "milk",
  barcode: "123",
  stock: 2,
  price: 10,
  discountPercent: 10,
  taxRate: 10,
  cost: 0,
  category: "Dairy",
  supplierId: "",
  reorderPoint: 0,
  status: "IN_STOCK",
};
const cart = useCartStore.getState;
beforeEach(() => {
  cart().clearCart();
});
test("cart keeps retry ID stable, changes it after edit, and respects stock", () => {
  cart().addItem(product);
  const first = cart().saleId;
  expect(first).toBeTruthy();
  expect(cart().saleId).toBe(first);
  cart().updateQuantity("a", 4);
  expect(cart().saleId).not.toBe(first);
  expect(cart().items[0].quantity).toBe(2);
  cart().addItem(product);
  expect(cart().getTotals()).toEqual({
    subtotal: 18,
    tax: 1.8,
    total: 19.8,
    count: 2,
  });
  cart().clearCart();
  expect(cart().saleId).toBe("");
});
test("API surfaces Spring problem details", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(JSON.stringify({ detail: "Insufficient stock" }), {
      status: 400,
      headers: { "content-type": "application/problem+json" },
    })) as unknown as typeof fetch;
  try {
    await expect(apiRequest("/test")).rejects.toMatchObject({
      status: 400,
      message: "Insufficient stock",
    });
  } finally {
    globalThis.fetch = original;
  }
});
