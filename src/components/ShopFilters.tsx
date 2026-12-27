"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { BUDGETS, KARATS, SORT_KEYS } from "@/lib/shop-filters";

type Values = { categorie?: string; q?: string; carat?: string; budget?: string; tri?: string };

/**
 * Filtres de la boutique : chaque changement met l'URL à jour immédiatement
 * (carat, budget, tri), la recherche après une courte pause de frappe.
 */
export default function ShopFilters({ values, activeCount }: { values: Values; activeCount: number }) {
  const { d, money, usdRate } = useI18n();
  const S = d.shop;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(values.q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = (patch: Values) => {
    const next: Values = { ...values, q, ...patch };
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v);
    const s = params.toString();
    start(() => router.push(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  };

  // recherche : on attend la fin de la frappe
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const onSearch = (v: string) => {
    setQ(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ q: v.trim().slice(0, 80) || undefined }), 450);
  };

  const chip = (active: boolean) =>
    `block border py-2 text-center text-xs transition ${active ? "border-ink bg-ink text-ivory" : "hairline bg-white hover:border-ink"}`;

  return (
    <div>
      <div className="lg:hidden">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn btn-outline w-full">
          {S.filter}{activeCount > 0 ? ` (${activeCount})` : ""} <span aria-hidden>{open ? "−" : "+"}</span>
        </button>
      </div>

      <form
        role="search"
        onSubmit={(e) => { e.preventDefault(); if (timer.current) clearTimeout(timer.current); go({ q: q.trim() || undefined }); setOpen(false); }}
        className={`${open ? "mt-4 block" : "hidden"} space-y-7 border hairline bg-white p-5 lg:sticky lg:top-44 lg:mt-0 lg:block lg:border-0 lg:bg-transparent lg:p-0 ${pending ? "opacity-60" : ""}`}
        aria-busy={pending}
      >
        <div>
          <label className="label" htmlFor="q">{S.search}</label>
          <input id="q" name="q" type="search" value={q} onChange={(e) => onSearch(e.target.value)} placeholder={S.searchPh} className="field" enterKeyHint="search" />
        </div>

        <fieldset>
          <legend className="label">{S.karat}</legend>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {["", ...KARATS.map(String)].map((k) => (
              <button key={k || "all"} type="button" aria-pressed={(values.carat ?? "") === k} onClick={() => go({ carat: k || undefined })} className={chip((values.carat ?? "") === k)}>
                {k ? `${k}K` : S.allKarats}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="label" htmlFor="budget">{S.budget}</label>
          <select id="budget" value={values.budget ?? ""} onChange={(e) => go({ budget: e.target.value || undefined })} className="field">
            <option value="">{S.noLimit}</option>
            {BUDGETS.map((b) => <option key={b} value={b}>{money(b * (usdRate ?? 1))}</option>)}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="tri">{S.sortBy}</label>
          <select id="tri" value={values.tri ?? "featured"} onChange={(e) => go({ tri: e.target.value === "featured" ? undefined : e.target.value })} className="field">
            {SORT_KEYS.map((k) => <option key={k} value={k}>{S.sorts[k]}</option>)}
          </select>
        </div>

        <div className="flex gap-2">
          <button className="btn btn-dark flex-1">{S.filter}</button>
          {activeCount > 0 && (
            <button
              type="button"
              aria-label="×"
              onClick={() => { setQ(""); start(() => router.push(values.categorie ? `${pathname}?categorie=${values.categorie}` : pathname, { scroll: false })); }}
              className="btn btn-outline px-4"
            >
              ×
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
