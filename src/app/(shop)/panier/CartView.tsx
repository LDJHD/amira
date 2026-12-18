"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useLiveQuote } from "@/components/useLiveQuote";
import { useI18n } from "@/i18n/client";
import { FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/pricing";
import { useCart } from "@/store/cart";

export default function CartView() {
  const { d, fmt, money, grams, option } = useI18n();
  const C = d.common;
  const { mounted, items, quote } = useLiveQuote();
  const { setQty, remove } = useCart();

  if (!mounted) return <div className="h-60 animate-pulse bg-cream" />;
  if (!items.length)
    return (
      <div className="border hairline bg-white p-8 text-center sm:p-14">
        <p className="font-serif text-2xl">{C.emptyCart}</p>
        <Link href="/boutique" className="btn btn-dark mt-6">{C.discover}</Link>
      </div>
    );

  const subtotal = quote?.subtotal ?? items.reduce((s, i) => s + i.price * i.qty, 0);
  const remaining = FREE_SHIPPING_FROM - subtotal;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-sand border-y hairline">
        {items.map((i) => {
          const q = quote?.items.find((x) => x.key === i.key);
          return (
            <li key={i.key} className="flex gap-3 py-5 sm:gap-5 sm:py-6">
              <Link href={`/produit/${i.slug}`} className="h-28 w-24 shrink-0 overflow-hidden bg-cream sm:h-32 sm:w-28">
                <ProductImage art={i.art} id={i.key} name={i.name} image_url={i.image_url} weight_g={i.weight_g} karat={i.karat} />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
                  <div className="min-w-0">
                    <Link href={`/produit/${i.slug}`} className="font-serif text-xl hover:text-gold-deep sm:text-2xl">{i.name}</Link>
                    <p className="text-sm text-muted">{i.option ? `${option(i.option)} · ` : ""}{fmt(C.goldKarats, { k: i.karat })} · {grams(i.weight_g)}</p>
                    {q && !q.available && <p className="mt-1 text-sm text-danger">{fmt(C.stockLeft, { n: q.stock })}</p>}
                  </div>
                  <p className="shrink-0 font-semibold sm:text-lg">{money(i.price * i.qty)}</p>
                </div>
                <div className="mt-auto flex items-center gap-4">
                  <div className="flex items-center border hairline">
                    <button type="button" className="px-3 py-1.5" onClick={() => setQty(i.key, i.qty - 1)} aria-label={C.decrease}>−</button>
                    <span className="w-8 text-center">{i.qty}</span>
                    <button type="button" className="px-3 py-1.5" onClick={() => setQty(i.key, i.qty + 1)} aria-label={C.increase}>+</button>
                  </div>
                  <button type="button" onClick={() => remove(i.key)} className="text-sm text-muted underline hover:text-danger">{C.remove}</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit border hairline bg-white p-5 sm:p-7 lg:sticky lg:top-44">
        <h2 className="font-serif text-2xl">{d.cart.summary}</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between"><dt>{C.subtotal}</dt><dd>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{C.insuredDelivery}</dt><dd>{remaining <= 0 ? C.offered : money(SHIPPING_FLAT)}</dd></div>
          <div className="flex justify-between border-t hairline pt-3 text-lg font-semibold"><dt>{d.cart.estimated}</dt><dd>{money(subtotal + (remaining <= 0 ? 0 : SHIPPING_FLAT))}</dd></div>
        </dl>
        {remaining > 0 && <p className="mt-3 text-xs text-muted">{fmt(d.cart.remaining, { p: money(remaining) })}</p>}
        <p className="mt-3 text-xs text-muted">{quote ? d.cart.verified : d.cart.verifying}</p>
        <Link href="/commande" className="btn btn-dark mt-6 w-full">{C.checkout}</Link>
        <Link href="/boutique" className="mt-3 block text-center text-sm underline-offset-4 hover:underline">{C.continueShopping}</Link>
      </aside>
    </div>
  );
}
