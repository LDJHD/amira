import type { Metadata } from "next";
import OrderSummary from "@/components/OrderSummary";
import { getOrderByRef } from "@/lib/data";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.track, robots: { index: false, follow: false } };
}

const digits = (s: string) => s.replace(/\D/g, "").slice(-8);

export default async function Track({ searchParams }: PageProps<"/suivi">) {
  const sp = await searchParams;
  const { d } = await getI18n();
  const T = d.track;
  const ref = String(sp.ref ?? "").trim().toUpperCase();
  const phone = String(sp.tel ?? "").trim();
  let result: Awaited<ReturnType<typeof getOrderByRef>> = null;
  let error = "";
  if (ref && phone) {
    const found = await getOrderByRef(ref);
    // on vérifie le téléphone pour ne pas exposer la commande d'un autre client
    if (found && digits(found.order.phone) === digits(phone)) result = found;
    else error = T.notFound;
  }
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 md:px-8">
      <div className="py-10 text-center md:py-12">
        <p className="eyebrow">{T.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{T.title}</h1>
      </div>
      <form className="grid grid-cols-1 gap-4 border hairline bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6">
        <div><label className="label" htmlFor="ref">{T.ref}</label><input id="ref" name="ref" defaultValue={ref} placeholder="AA-XXXXXXX" className="field uppercase" dir="ltr" required /></div>
        <div><label className="label" htmlFor="tel">{T.phone}</label><input id="tel" name="tel" defaultValue={phone} className="field" inputMode="tel" dir="ltr" required /></div>
        <button className="btn btn-dark">{T.search}</button>
      </form>
      {error && <p className="mt-6 text-center text-danger">{error}</p>}
      {result && <div className="mt-8"><OrderSummary order={result.order} items={result.items} /></div>}
    </div>
  );
}
