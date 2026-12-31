"use client";

import { create } from "zustand";
import type { CartItem, Product } from "@/types/domain";

interface CartState {
  saleId: string;
  items: CartItem[];
  addItem: (product: Product) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getTotals: () => {
    subtotal: number;
    tax: number;
    total: number;
    count: number;
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  saleId: "",
  items: [],
  addItem: (product) =>
    set((state) => {
      const saleId = crypto.randomUUID();
      const existing = state.items.find((i) => i.product.id === product.id);
      if ((existing?.quantity ?? 0) >= product.stock) return state;
      if (existing) {
        return {
          saleId,
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        };
      }
      return { saleId, items: [...state.items, { product, quantity: 1 }] };
    }),
  updateQuantity: (productId, quantity) =>
    set((state) => ({
      saleId: crypto.randomUUID(),
      items:
        quantity <= 0
          ? state.items.filter((i) => i.product.id !== productId)
          : state.items.map((i) =>
              i.product.id === productId
                ? { ...i, quantity: Math.min(quantity, i.product.stock) }
                : i,
            ),
    })),
  removeItem: (productId) =>
    set((state) => ({
      saleId: crypto.randomUUID(),
      items: state.items.filter((i) => i.product.id !== productId),
    })),
  clearCart: () => set({ items: [], saleId: "" }),
  getTotals: () => {
    const items = get().items;
    const net = (i: CartItem) => {
      const amount = Math.round(i.product.price * 100) * i.quantity;
      return (
        amount - Math.round((amount * (i.product.discountPercent ?? 0)) / 100)
      );
    };
    const netCents = items.reduce((s, i) => s + net(i), 0);
    const taxCents = items.reduce(
      (s, i) => s + Math.round((net(i) * i.product.taxRate) / 100),
      0,
    );
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    return {
      subtotal: netCents / 100,
      tax: taxCents / 100,
      total: (netCents + taxCents) / 100,
      count,
    };
  },
}));
