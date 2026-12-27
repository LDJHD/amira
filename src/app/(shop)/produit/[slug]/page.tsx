import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductBuyBox from "@/components/ProductBuyBox";
import ProductCard from "@/components/ProductCard";
import ProductMedia from "@/components/ProductMedia";
import { getProduct, getRelated, videoCover } from "@/lib/data";
import { absoluteUrl, jsonLdString, ORGANIZATION_ID, priceValidUntil, SITE_URL } from "@/lib/seo";
import { getI18n } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const [p, { d, fmt, grams, money }] = await Promise.all([getProduct((await params).slug), getI18n()]);
  if (!p) return { title: d.meta.notFound, robots: { index: false } };
  const title = fmt(d.meta.productTitle, { name: p.name, k: p.karat, w: grams(p.weight_g) });
  const description = [p.description, `${fmt(d.common.goldKarats, { k: p.karat })} · ${grams(p.weight_g)} · ${money(p.from_price)}`, p.name_ar].filter(Boolean).join(" — ").slice(0, 300);
  const url = `/produit/${p.slug}`;
  const image = p.image_url ?? (p.video_url ? videoCover(p) : null);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, images: image ? [{ url: image, alt: p.name }] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/produit/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [related, { d, locale, fmt, usd }] = await Promise.all([getRelated(p), getI18n()]);
  const P = d.product;
  const fixed = p.fixed_price != null && p.fixed_price > 0;
  const url = `${SITE_URL}/produit/${p.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#produit`,
      name: p.name,
      alternateName: p.name_ar ?? undefined,
      description: p.description ?? undefined,
      sku: p.sku,
      url,
      image: [p.image_url, p.video_url ? videoCover(p) : null].filter(Boolean).map((i) => absoluteUrl(i)),
      category: p.category_name,
      material: `Or ${p.karat} carats`,
      weight: { "@type": "QuantitativeValue", value: Number(p.weight_g), unitCode: "GRM" },
      brand: { "@type": "Brand", name: "Amira Al Dahab" },
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "USD",
        price: (p.from_price / usd).toFixed(2),
        // le prix suit le cours de l'or : valable jusqu'à la prochaine mise à jour
        priceValidUntil: priceValidUntil(),
        availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": ORGANIZATION_ID },
      },
      subjectOf: p.video_url
        ? {
            "@type": "VideoObject",
            name: p.name,
            description: p.description ?? p.name,
            thumbnailUrl: absoluteUrl(videoCover(p)),
            contentUrl: absoluteUrl(p.video_url),
            uploadDate: new Date(p.created_at).toISOString(),
          }
        : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: d.nav.home, item: SITE_URL },
        { "@type": "ListItem", position: 2, name: p.category_name, item: `${SITE_URL}/boutique?categorie=${p.category_slug}` },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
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
