"use client";

import { create } from "zustand";
import type { CartItem, Product } from "@/types/domain";

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getTotals: () => { subtotal: number; tax: number; total: number; count: number };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  addItem: (product) =>
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { product, quantity: 1 }] };
    }),
  updateQuantity: (productId, quantity) =>
    set((state) => ({
      items:
        quantity <= 0
          ? state.items.filter((i) => i.product.id !== productId)
          : state.items.map((i) =>
              i.product.id === productId ? { ...i, quantity } : i
            ),
    })),
  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.product.id !== productId),
    })),
  clearCart: () => set({ items: [] }),
  getTotals: () => {
    const items = get().items;
    const subtotalCents = items.reduce(
      (sum, i) => sum + Math.round(i.product.price * 100) * i.quantity,
      0
    );
    const taxCents = items.reduce(
      (sum, i) =>
        sum +
        Math.round(
          Math.round(i.product.price * 100) * i.quantity * (i.product.taxRate / 100)
        ),
      0
    );
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    return {
      subtotal: subtotalCents / 100,
      tax: taxCents / 100,
      total: (subtotalCents + taxCents) / 100,
      count,
    };
  },
}));
