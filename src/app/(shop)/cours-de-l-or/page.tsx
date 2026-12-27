import Link from "next/link";
import type { Metadata } from "next";
import GoldCalculator from "@/components/GoldCalculator";
import { getRates } from "@/lib/data";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.rates, alternates: { canonical: "/cours-de-l-or" } };
}

export default async function RatesPage() {
  const [rates, { d, fmt, money, dateTime, locale }] = await Promise.all([getRates(), getI18n()]);
  const R = d.rates;
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
      <div className="py-10 text-center md:py-12">
        <p className="eyebrow">{fmt(R.updated, { d: rates[0] ? dateTime(rates[0].updated_at) : "—" })}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{R.title}</h1>
        {locale !== "ar" && <p className="mt-1 font-arabic text-2xl text-gold-deep" dir="rtl">أسعار الذهب اليوم</p>}
      </div>

      <div className="overflow-x-auto border hairline bg-white">
        <table className="w-full text-start">
          <thead className="bg-ink text-xs tracking-[0.12em] text-ivory uppercase">
            <tr><th className="px-4 py-4 text-start sm:px-6">{R.karat}</th><th className="px-4 py-4 text-start sm:px-6">{R.sell}</th><th className="px-4 py-4 text-start sm:px-6">{R.buy}</th><th className="hidden px-6 py-4 text-start sm:table-cell">{R.purity}</th></tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {rates.map((r) => (
              <tr key={r.karat}>
                <td className="px-4 py-5 font-serif text-xl whitespace-nowrap sm:px-6 sm:text-2xl">{fmt(d.common.karats, { k: r.karat })}</td>
                <td className="px-4 py-5 font-semibold whitespace-nowrap sm:px-6 sm:text-lg">{money(r.sell_per_gram)}</td>
                <td className="px-4 py-5 text-muted whitespace-nowrap sm:px-6">{money(r.buy_per_gram)}</td>
                <td className="hidden px-6 py-5 text-muted sm:table-cell" dir="ltr">{((r.karat / 24) * 1000).toFixed(0)} ‰</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl">{R.howTitle}</h2>
          <p className="mt-4 text-ink-soft"><strong>{R.formula}</strong>. {R.howText}</p>
          <p className="mt-4 text-ink-soft">{R.buybackText}</p>
          <Link href="/boutique?categorie=lingots-pieces" className="btn btn-dark mt-6">{R.seeBars}</Link>
        </div>
        <GoldCalculator rates={rates.map((r) => ({ karat: r.karat, sell: Number(r.sell_per_gram), buy: Number(r.buy_per_gram) }))} />
      </div>
    </div>
  );
}
