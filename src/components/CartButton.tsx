"use client";

import { useEffect, useState } from "react";
import { cartCount, useCart } from "@/store/cart";
import { useI18n } from "@/i18n/client";

export default function CartButton() {
  const { d, fmt } = useI18n();
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const n = mounted ? cartCount(items) : 0;
  return (
    <button type="button" onClick={() => setOpen(true)} className="relative hover:text-gold-deep" aria-label={fmt(d.nav.cartLabel, { n })}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
      {n > 0 && (
        <span className="absolute -end-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-white">{n}</span>
      )}
    </button>
  );
}
