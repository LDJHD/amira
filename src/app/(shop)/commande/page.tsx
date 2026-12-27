import type { Metadata } from "next";
import { getStores } from "@/lib/data";
import { getI18n } from "@/i18n/server";
import CheckoutForm from "./CheckoutForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.checkout, robots: { index: false, follow: false } };
}

export default async function CheckoutPage() {
  const [stores, { d }] = await Promise.all([getStores(), getI18n()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
      <div className="py-10 text-center md:py-12">
        <p className="eyebrow">{d.checkout.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{d.checkout.title}</h1>
      </div>
      <CheckoutForm stores={stores.map((s) => ({ id: s.id, name: s.name, address: `${s.address}, ${s.city}` }))} />
    </div>
  );
}
