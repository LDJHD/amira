import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductBuyBox from "@/components/ProductBuyBox";
import ProductCard from "@/components/ProductCard";
import ProductMedia from "@/components/ProductMedia";
import { getProduct, getRelated } from "@/lib/data";
import { getI18n } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const [p, { d, fmt, grams }] = await Promise.all([getProduct((await params).slug), getI18n()]);
  return p ? { title: fmt(d.meta.productTitle, { name: p.name, k: p.karat, w: grams(p.weight_g) }), description: p.description ?? undefined } : { title: d.meta.notFound };
}

export default async function ProductPage({ params }: PageProps<"/produit/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [related, { d, locale, fmt }] = await Promise.all([getRelated(p), getI18n()]);
  const P = d.product;
  const fixed = p.fixed_price != null && p.fixed_price > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 md:px-8">
      <nav className="truncate py-5 text-xs tracking-wide text-muted sm:py-6" aria-label={d.nav.home}>
        <Link href="/" className="hover:text-ink">{d.nav.home}</Link> /{" "}
        <Link href={`/boutique?categorie=${p.category_slug}`} className="hover:text-ink">{p.category_name}</Link> /{" "}
        <span className="text-ink">{p.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
        <div className="md:sticky md:top-44 md:self-start">
          <ProductMedia p={{ id: p.id, art: p.art, name: p.name, image_url: p.image_url, video_url: p.video_url, weight_g: p.weight_g, karat: p.karat }} />
          <div className="mt-3 grid grid-cols-3 gap-3 text-center text-[11px] tracking-[0.14em] text-muted uppercase">
            <div className="border hairline px-1 py-3">{P.hallmarked}</div>
            <div className="border hairline px-1 py-3">{P.invoice}</div>
            <div className="border hairline px-1 py-3">{P.box}</div>
          </div>
        </div>

        <div>
          <p className="eyebrow">{p.category_name} · {fmt(d.common.ref, { sku: p.sku })}</p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{p.name}</h1>
          {p.name_ar && locale !== "ar" && <p className="mt-1 font-arabic text-2xl text-gold-deep" dir="rtl">{p.name_ar}</p>}
          {p.description && <p className="mt-4 leading-relaxed text-ink-soft">{p.description}</p>}

          <ProductBuyBox
            p={{
              id: p.id, slug: p.slug, name: p.name, sku: p.sku, art: p.art, image_url: p.image_url,
              karat: p.karat, weight_g: p.weight_g, price: p.price, rate: p.rate, metal: p.metal, making: p.making,
              making_per_gram: p.making_per_gram, fixed, size_info: p.size_info, stock: p.stock,
              options: p.options, default_option: p.default_option,
            }}
          />
          <details className="group border-t hairline">
            <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-serif text-xl">
              {P.shippingTitle} <span className="text-gold-deep transition group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 text-sm text-ink-soft">{P.shippingText}</p>
          </details>
          <details className="group border-y hairline">
            <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-serif text-xl">
              {P.buybackTitle} <span className="text-gold-deep transition group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 text-sm text-ink-soft">{P.buybackText}</p>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="font-serif text-3xl md:text-4xl">{P.related}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
