"use client";

import Link from "next/link";
import { useEffect } from "react";
import { cartTotal, useCart } from "@/store/cart";
import { useI18n } from "@/i18n/client";
import ProductImage from "./ProductImage";

export default function CartDrawer() {
  const { d, money, grams, option } = useI18n();
  const { items, open, setOpen, setQty, remove } = useCart();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;
  const total = cartTotal(items);
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
      <aside className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-ivory shadow-2xl" aria-label={d.common.yourCart}>
        <div className="flex items-center justify-between border-b hairline px-5 py-4 sm:px-6 sm:py-5">
          <h2 className="font-serif text-2xl">{d.common.yourCart}</h2>
          <button type="button" className="text-2xl" aria-label={d.nav.close} onClick={() => setOpen(false)}>×</button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="font-serif text-xl">{d.common.emptyCart}</p>
            <Link href="/boutique" onClick={() => setOpen(false)} className="btn btn-dark">{d.common.discover}</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-sand overflow-y-auto px-5 sm:px-6">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 py-4">
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-cream">
                    <ProductImage art={i.art} id={i.key} name={i.name} image_url={i.image_url} weight_g={i.weight_g} karat={i.karat} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <Link href={`/produit/${i.slug}`} onClick={() => setOpen(false)} className="font-serif text-lg leading-tight hover:text-gold-deep">{i.name}</Link>
                    <p className="text-xs text-muted">{i.option ? `${option(i.option)} · ` : ""}{i.karat}K · {grams(i.weight_g)}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border hairline">
                        <button type="button" className="px-2.5 py-1" onClick={() => setQty(i.key, i.qty - 1)} aria-label={d.common.decrease}>−</button>
                        <span className="w-6 text-center text-sm">{i.qty}</span>
                        <button type="button" className="px-2.5 py-1" onClick={() => setQty(i.key, i.qty + 1)} aria-label={d.common.increase}>+</button>
                      </div>
                      <p className="font-semibold">{money(i.price * i.qty)}</p>
                    </div>
                    <button type="button" onClick={() => remove(i.key)} className="mt-1 self-start text-xs text-muted underline hover:text-danger">{d.common.remove}</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t hairline px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex justify-between text-lg">
                <span>{d.cart.subtotalEstimated}</span>
                <span className="font-semibold">{money(total)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">{d.cart.recalculated}</p>
              <div className="mt-4 grid gap-2">
                <Link href="/commande" onClick={() => setOpen(false)} className="btn btn-dark w-full">{d.common.checkout}</Link>
                <Link href="/panier" onClick={() => setOpen(false)} className="btn btn-outline w-full">{d.cart.view}</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
