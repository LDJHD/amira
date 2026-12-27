import Link from "next/link";
import type { Metadata } from "next";
import { getStores } from "@/lib/data";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.stores, alternates: { canonical: "/boutiques" } };
}

export default async function StoresPage() {
  const [stores, { d, locale }] = await Promise.all([getStores(), getI18n()]);
  const S = d.stores;
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 md:px-8">
      <div className="py-10 text-center md:py-12">
        <p className="eyebrow">{S.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{S.title}</h1>
        <p className="mx-auto mt-3 max-w-xl text-ink-soft">{S.intro}</p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {stores.map((s) => (
          <article key={s.id} className="border hairline bg-white p-6 sm:p-8">
            {locale !== "ar" && <p className="font-arabic text-xl text-gold-deep" dir="rtl">{s.name_ar}</p>}
            <h2 className="font-serif text-3xl">{s.name}</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div><dt className="label">{S.address}</dt><dd>{s.address}, {s.city}</dd>{s.landmark && <dd className="text-muted">{s.landmark}</dd>}</div>
              {s.hours && <div><dt className="label">{S.hours}</dt><dd>{s.hours}</dd></div>}
              {s.phone && <div><dt className="label">{S.phone}</dt><dd><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-gold-deep" dir="ltr">{s.phone}</a></dd></div>}
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              {s.map_url && <a href={s.map_url} target="_blank" rel="noreferrer" className="btn btn-dark">{d.common.directions}</a>}
              <Link href="/contact" className="btn btn-outline">{d.common.appointment}</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
