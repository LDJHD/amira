"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "@/store/cart";
import { useI18n } from "@/i18n/client";

export default function AddToCart({ item, stock }: { item: Omit<CartItem, "qty" | "key">; stock: number }) {
  const { d } = useI18n();
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const router = useRouter();
  const max = Math.max(1, Math.min(10, stock));
  const disabled = stock <= 0;

  return (
    <div className="flex gap-2 sm:gap-3">
      <div className="flex items-center border border-ink/30">
        <button type="button" className="px-3 py-3 sm:px-4" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={d.common.decrease} disabled={disabled}>−</button>
        <span className="w-8 text-center">{qty}</span>
        <button type="button" className="px-3 py-3 sm:px-4" onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label={d.common.increase} disabled={disabled}>+</button>
      </div>
      <button type="button" className="btn btn-dark min-w-0 flex-1 !px-4 text-center" disabled={disabled} onClick={() => add(item, qty)}>
        {disabled ? d.product.unavailable : d.product.addToCart}
      </button>
      <button
        type="button"
        className="btn btn-gold hidden sm:inline-flex"
        disabled={disabled}
        onClick={() => { add(item, qty); setOpen(false); router.push("/commande"); }}
      >
        {d.product.buy}
      </button>
    </div>
  );
}
