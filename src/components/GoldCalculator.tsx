"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { roundPrice } from "@/lib/pricing";

export default function GoldCalculator({ rates }: { rates: { karat: number; sell: number; buy: number }[] }) {
  const { d, fmt, money, usdRate } = useI18n();
  const rate = usdRate ?? 1; // façon saisie dans la devise affichée, cours en EGP
  const C = d.calc;
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [karat, setKarat] = useState(rates.find((r) => r.karat === 21)?.karat ?? rates[0]?.karat ?? 21);
  const [weight, setWeight] = useState(10);
  const [making, setMaking] = useState(Math.round((150 / rate) * 100) / 100);
  const r = rates.find((x) => x.karat === karat);
  const result = !r ? 0 : mode === "buy" ? roundPrice(weight * (r.sell + making * rate)) : Math.floor(weight * r.buy);

  return (
    <div className="border hairline bg-white p-5 sm:p-7">
      <div className="grid grid-cols-2 border hairline text-xs font-semibold tracking-[0.14em] uppercase">
        <button type="button" onClick={() => setMode("buy")} className={`py-3 ${mode === "buy" ? "bg-ink text-ivory" : ""}`}>{C.buy}</button>
        <button type="button" onClick={() => setMode("sell")} className={`py-3 ${mode === "sell" ? "bg-ink text-ivory" : ""}`}>{C.sell}</button>
      </div>
      <div className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="ck">{C.karat}</label>
          <select id="ck" className="field" value={karat} onChange={(e) => setKarat(Number(e.target.value))}>
            {rates.map((x) => <option key={x.karat} value={x.karat}>{fmt(d.common.karats, { k: x.karat })}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="cw">{C.weight}</label>
          <input id="cw" type="number" min={0} step={0.1} className="field" value={weight} onChange={(e) => setWeight(Math.max(0, Number(e.target.value)))} />
        </div>
        {mode === "buy" && (
          <div>
            <label className="label" htmlFor="cm">{C.making}</label>
            <input id="cm" type="number" min={0} step={usdRate ? 0.1 : 5} className="field" value={making} onChange={(e) => setMaking(Math.max(0, Number(e.target.value)))} />
          </div>
        )}
      </div>
      <div className="mt-6 border-t hairline pt-5">
        <p className="text-xs tracking-[0.16em] text-muted uppercase">{mode === "buy" ? C.estimated : C.buyback}</p>
        <p className="font-serif text-3xl text-gold-deep sm:text-4xl">{money(result)}</p>
      </div>
    </div>
  );
}
