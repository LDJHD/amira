import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderSummary from "@/components/OrderSummary";
import { getOrderByRef } from "@/lib/data";
import { whatsappLink } from "@/lib/format";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.confirmed, robots: { index: false } };
}

export default async function Confirmation({ params }: PageProps<"/commande/confirmation/[ref]">) {
  const { ref } = await params;
  const [data, { d, fmt, money }] = await Promise.all([getOrderByRef(ref), getI18n()]);
  if (!data) notFound();
  const { order, items } = data;
  const [before, after] = d.confirm.text.split("{phone}");
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 md:px-8">
      <div className="py-10 text-center md:py-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold/15 text-3xl text-gold-deep">✓</div>
        <h1 className="mt-5 font-serif text-4xl md:text-5xl">{fmt(d.confirm.thanks, { name: order.customer_name.split(" ")[0] })}</h1>
        <p className="mx-auto mt-3 max-w-lg text-ink-soft">
          {before}<strong dir="ltr">{order.phone}</strong>{after}
        </p>
      </div>
      <OrderSummary order={order} items={items} />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href={whatsappLink(fmt(d.confirm.waMessage, { ref: order.reference, total: money(order.total) }))} target="_blank" rel="noreferrer" className="btn btn-gold">
          {d.confirm.whatsapp}
        </a>
        <Link href="/boutique" className="btn btn-outline">{d.common.continueShopping}</Link>
      </div>
    </div>
  );
}
