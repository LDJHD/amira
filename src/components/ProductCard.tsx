import Link from "next/link";
import type { Product } from "@/lib/data";
import { getI18n } from "@/i18n/server";
import ProductImage from "./ProductImage";
import QuickAdd from "./QuickAdd";

export default async function ProductCard({ p }: { p: Product }) {
  const { d, fmt, money, grams, locale } = await getI18n();
  const ranged = p.options.length > 1 && p.from_price < Math.max(...p.options.map((o) => o.price));
  return (
    <article className="group relative flex flex-col">
      <Link href={`/produit/${p.slug}`} className="shine relative block aspect-[4/5] overflow-hidden bg-cream">
        <ProductImage {...p} className="transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute start-2 top-2 flex flex-col items-start gap-1.5 sm:start-3 sm:top-3">
          <span className="bg-ink/85 px-2 py-1 text-[10px] font-semibold tracking-[0.18em] text-ivory">{p.karat}K</span>
          {p.is_new ? <span className="bg-gold px-2 py-1 text-[10px] font-semibold tracking-[0.18em] text-white uppercase">{d.common.isNew}</span> : null}
        </div>
        {p.video_url && (
          <span className="absolute end-2 top-2 flex items-center gap-1 bg-ivory/90 px-2 py-1 text-[10px] font-semibold tracking-[0.14em] text-ink uppercase sm:end-3 sm:top-3" title={d.product.video}>
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-gold-deep" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
            <span className="hidden sm:inline">{d.product.video}</span>
          </span>
        )}
        {p.stock <= 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-ivory/90 py-2 text-center text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">{d.common.madeToOrder}</span>
        )}
      </Link>
      <div className="mt-3 flex flex-1 flex-col sm:mt-4">
        <p className="text-[11px] tracking-[0.18em] text-muted uppercase">{p.category_name}</p>
        <h3 className="mt-1 font-serif text-lg leading-snug sm:text-xl">
          <Link href={`/produit/${p.slug}`} className="hover:text-gold-deep">{p.name}</Link>
        </h3>
        {p.name_ar && locale !== "ar" && <p className="font-arabic text-sm text-muted" dir="rtl">{p.name_ar}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="text-base font-semibold sm:text-lg">
              {ranged && <span className="me-1 text-xs font-normal text-muted">{d.common.from}</span>}
              {money(ranged ? p.from_price : p.price)}
            </p>
            <p className="text-xs text-muted">
              {ranged ? fmt(d.common.sizes, { n: p.options.length }) : grams(p.weight_g)} · {fmt(d.common.goldKarats, { k: p.karat })}
            </p>
          </div>
          {p.stock > 0 && <QuickAdd p={{ id: p.id, option: p.default_option, slug: p.slug, name: p.name, art: p.art, price: p.price, karat: p.karat, weight_g: p.weight_g, image_url: p.image_url }} />}
        </div>
      </div>
    </article>
  );
}
