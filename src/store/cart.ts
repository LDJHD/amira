"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Une ligne de panier = un produit dans une mesure donnée (longueur, taille…). */
export type CartItem = {
  key: string;
  id: number;
  option: string | null;
  slug: string;
  name: string;
  art: string;
  price: number;
  qty: number;
  karat: number;
  weight_g: number;
  image_url: string | null;
};

export const lineKey = (id: number, option: string | null | undefined) => `${id}|${option ?? ""}`;

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (item: Omit<CartItem, "qty" | "key">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (v: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (item, qty = 1) =>
        set((s) => {
          const key = lineKey(item.id, item.option);
          const existing = s.items.find((i) => i.key === key);
          const items = existing
            ? s.items.map((i) => (i.key === key ? { ...i, ...item, key, qty: Math.min(10, i.qty + qty) } : i))
            : [...s.items, { ...item, key, qty }];
          return { items, open: true };
        }),
      setQty: (key, qty) => set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "aa-cart",
      version: 2,
      partialize: (s) => ({ items: s.items }),
      // paniers enregistrés avant l'arrivée des mesures : on ajoute la clé de ligne
      migrate: (state) => {
        const items = ((state as { items?: Partial<CartItem>[] })?.items ?? [])
          .filter((i) => typeof i.id === "number")
          .map((i) => ({ ...i, option: i.option ?? null, key: lineKey(i.id!, i.option) })) as CartItem[];
        return { items };
      },
    }
  )
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const cartTotal = (items: CartItem[]) => items.reduce((n, i) => n + i.qty * i.price, 0);
