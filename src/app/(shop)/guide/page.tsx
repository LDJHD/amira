import type { Metadata } from "next";
import { FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/pricing";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.guide, alternates: { canonical: "/guide" } };
}

export default async function GuidePage() {
  const { d, fmt, money } = await getI18n();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 md:px-8">
      <div className="py-10 text-center md:py-12">
        <p className="eyebrow">{d.guide.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{d.guide.title}</h1>
      </div>
      <div className="divide-y divide-sand border-y hairline">
        {d.guide.sections.map((s) => (
          <section key={s.t} className="py-7 md:py-8">
            <h2 className="font-serif text-2xl md:text-3xl">{s.t}</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">{fmt(s.d, { ship: money(SHIPPING_FLAT), free: money(FREE_SHIPPING_FROM) })}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
