"use client";

import { useState } from "react";
import AddToCart from "./AddToCart";
import { whatsappLink } from "@/lib/format";
import { useI18n } from "@/i18n/client";

type Option = { label: string; weight: number; price: number; metal: number; making: number };

type Props = {
  p: {
    id: number; slug: string; name: string; sku: string; art: string; image_url: string | null;
    karat: number; weight_g: number; price: number; rate: number; metal: number; making: number;
    making_per_gram: number; fixed: boolean; size_info: string | null; stock: number;
    options: Option[]; default_option: string | null;
  };
};

/** Prix, choix de la mesure, ajout au panier et détail du calcul. */
export default function ProductBuyBox({ p }: Props) {
  const { d, fmt, money, grams, option } = useI18n();
  const P = d.product;
  const [label, setLabel] = useState(p.default_option);
  const opt = p.options.find((o) => o.label === label) ?? null;
  const weight = opt?.weight ?? p.weight_g;
  const price = opt?.price ?? p.price;
  const metal = opt?.metal ?? p.metal;
  const making = opt?.making ?? p.making;
  const perGram = weight > 0 ? price / weight : 0;
  const ref = [fmt(P.waRef, { sku: p.sku }), opt ? fmt(P.waSize, { size: option(opt.label) }) : null, `${p.karat}K`, grams(weight)].filter(Boolean).join(", ");

  return (
    <>
      <p className="mt-6 text-3xl font-semibold">{money(price)}</p>
      <p className="text-xs text-muted">
        {P.priceNote}
        {!p.fixed && <> · <span className="text-ink">{fmt(P.perGramNote, { p: money(perGram) })}</span></>}
      </p>

      {p.options.length > 0 && (
        <fieldset className="mt-8">
          <legend className="flex w-full flex-wrap items-baseline justify-between gap-x-3 text-[11px] tracking-[0.16em] text-muted uppercase">
            <span>{P.size}</span>
            <span className="normal-case tracking-normal">{P.sizeHint}</span>
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:flex sm:flex-wrap">
            {p.options.map((o) => {
              const active = o.label === label;
              return (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLabel(o.label)}
                  className={`border px-3 py-2 text-start transition sm:min-w-[96px] ${active ? "border-ink bg-ink text-ivory" : "hairline bg-white hover:border-ink"}`}
                >
                  <span className="block text-sm font-semibold">{option(o.label)}</span>
                  <span className={`block text-[11px] ${active ? "text-ivory/70" : "text-muted"}`}>{grams(o.weight)} · {money(o.price)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <dl className="mt-8 grid grid-cols-3 border-y hairline py-5 text-center">
        <div><dt className="text-[11px] tracking-[0.16em] text-muted uppercase">{P.karat}</dt><dd className="mt-1 font-serif text-2xl">{p.karat}K</dd></div>
        <div className="border-x hairline"><dt className="text-[11px] tracking-[0.16em] text-muted uppercase">{P.weight}</dt><dd className="mt-1 font-serif text-2xl">{grams(weight)}</dd></div>
        <div className="px-1"><dt className="text-[11px] tracking-[0.16em] text-muted uppercase">{opt ? P.size : P.dimensions}</dt><dd className="mt-1 text-sm">{opt ? option(opt.label) : (p.size_info ?? "—")}</dd></div>
      </dl>
      {opt && p.size_info && <p className="mt-2 text-xs text-muted">{p.size_info}</p>}

      <div className="mt-8">
        <AddToCart
          item={{ id: p.id, option: opt?.label ?? null, slug: p.slug, name: p.name, art: p.art, price, karat: p.karat, weight_g: weight, image_url: p.image_url }}
          stock={p.stock}
        />
        <a
          href={whatsappLink(fmt(P.waMessage, { name: p.name, ref, price: money(price) }))}
          target="_blank" rel="noreferrer"
          className="btn mt-3 w-full border border-[#1f8f4e] text-[#1f8f4e] hover:bg-[#1f8f4e] hover:text-white"
        >
          {P.whatsapp}
        </a>
        <p className="mt-3 text-center text-xs text-muted">
          {p.stock > 0 ? (p.stock <= 3 ? fmt(P.lastOnes, { n: p.stock }) : P.inStock) : P.onOrder}
        </p>
      </div>

      <details className="group mt-10 border-t hairline" open>
        <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-serif text-xl">
          {P.priceDetail} <span className="text-gold-deep transition group-open:rotate-45">+</span>
        </summary>
        {p.fixed ? (
          <p className="pb-5 text-sm text-ink-soft">{P.fixed}</p>
        ) : (
          <dl className="space-y-2 pb-5 text-sm">
            <div className="flex justify-between gap-4"><dt>{fmt(P.rateOf, { k: p.karat })}</dt><dd className="shrink-0">{money(p.rate)} {d.common.perGram}</dd></div>
            <div className="flex justify-between gap-4"><dt>{fmt(P.metal, { w: grams(weight), r: money(p.rate) })}</dt><dd className="shrink-0">{money(metal)}</dd></div>
            <div className="flex justify-between gap-4"><dt>{fmt(P.makingOf, { m: money(p.making_per_gram) })}</dt><dd className="shrink-0">{money(making)}</dd></div>
            <div className="flex justify-between gap-4 border-t hairline pt-2 font-semibold"><dt>{P.totalRounded}</dt><dd className="shrink-0">{money(price)}</dd></div>
          </dl>
        )}
      </details>
    </>
  );
}
