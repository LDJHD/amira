import type { Metadata } from "next";
import CartView from "./CartView";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.cart, robots: { index: false, follow: false } };
}

export default async function CartPage() {
  const { d } = await getI18n();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8">
      <h1 className="py-10 text-center font-serif text-4xl md:py-12 md:text-5xl">{d.common.yourCart}</h1>
      <CartView />
    </div>
  );
}
