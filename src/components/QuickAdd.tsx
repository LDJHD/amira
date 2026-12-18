"use client";

import { useCart, type CartItem } from "@/store/cart";
import { useI18n } from "@/i18n/client";

export default function QuickAdd({ p }: { p: Omit<CartItem, "qty" | "key"> }) {
  const { d, fmt } = useI18n();
  const add = useCart((s) => s.add);
  return (
    <button
      type="button"
      onClick={() => add(p)}
      aria-label={fmt(d.common.addTo, { name: p.name })}
      className="grid h-9 w-9 shrink-0 sm:h-10 sm:w-10 place-items-center border border-ink/80 text-ink transition hover:bg-ink hover:text-ivory"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 5v14M5 12h14" /></svg>
    </button>
  );
}
