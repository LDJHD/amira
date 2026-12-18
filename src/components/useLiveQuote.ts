"use client";

import { useEffect, useState } from "react";
import { quoteCart, type QuoteLine } from "@/lib/actions";
import { useCart } from "@/store/cart";
import { useI18n } from "@/i18n/client";

/** Recalcule le panier au cours du jour côté serveur. */
export function useLiveQuote() {
  const { locale } = useI18n();
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [quote, setQuote] = useState<{ items: QuoteLine[]; subtotal: number } | null>(null);
  const key = JSON.stringify([locale, items.map((i) => ({ id: i.id, qty: i.qty, option: i.option }))]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    let alive = true;
    const lines = (JSON.parse(key) as [string, { id: number; qty: number; option: string | null }[]])[1];
    const run = lines.length ? quoteCart(lines) : Promise.resolve({ items: [] as QuoteLine[], subtotal: 0 });
    run.then((q) => {
      if (!alive) return;
      setQuote({ items: q.items, subtotal: q.subtotal });
      // retire du panier les articles qui n'existent plus et met à jour les prix
      const st = useCart.getState();
      const byKey = new Map(q.items.map((i) => [i.key, i]));
      const next = st.items.filter((i) => byKey.has(i.key)).map((i) => {
        const x = byKey.get(i.key)!;
        return { ...i, name: x.name, price: x.price, weight_g: x.weight_g };
      });
      if (JSON.stringify(next) !== JSON.stringify(st.items)) useCart.setState({ items: next });
    }).catch(() => alive && setQuote(null));
    return () => { alive = false; };
  }, [key, mounted]);

  return { mounted, items, quote };
}
