import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import ShopFilters from "@/components/ShopFilters";
import { BUDGETS, KARATS, SORT_KEYS } from "@/lib/shop-filters";
import { getCategories, getProducts, type ProductFilters } from "@/lib/data";
import { getI18n } from "@/i18n/server";

export async function generateMetadata({ searchParams }: PageProps<"/boutique">): Promise<Metadata> {
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) as string | undefined;
  const [categories, { d }] = await Promise.all([getCategories(), getI18n()]);
  const cat = categories.find((c) => c.slug === one("categorie"));
  // une recherche ou un filtre (carat, budget, tri) n'est pas une page à indexer : Google garde la version sans filtre
  const filtered = ["q", "carat", "budget", "tri"].some((k) => one(k));
  const canonical = cat ? `/boutique?categorie=${cat.slug}` : "/boutique";
  const title = cat ? `${cat.name}${cat.name_ar ? ` — ${cat.name_ar}` : ""}` : d.meta.shop;
  const description = cat ? [cat.tagline, d.meta.description].filter(Boolean).join(" ") : d.meta.description;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { url: canonical, title, description, images: cat?.image_url ? [{ url: cat.image_url, alt: cat.name }] : undefined },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function Shop({ searchParams }: PageProps<"/boutique">) {
  const sp = await searchParams;
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) as string | undefined;

  // on ne garde que des valeurs valides : un paramètre inconnu est ignoré
  const karat = KARATS.includes(Number(one("carat"))) ? Number(one("carat")) : undefined;
  const budget = BUDGETS.includes(Number(one("budget"))) ? Number(one("budget")) : undefined;
  const sort = SORT_KEYS.find((s) => s === one("tri")) ?? "featured";
  const q = one("q")?.trim().slice(0, 80) || undefined;

  const [categories, { d, fmt, locale }] = await Promise.all([getCategories(), getI18n()]);
  const current = categories.find((c) => c.slug === one("categorie"));
  const filters: ProductFilters = { category: current?.slug, karat, q, sort, maxPrice: budget };
  const products = await getProducts(filters);
  const S = d.shop;

  const values = { categorie: current?.slug, q, carat: karat ? String(karat) : undefined, budget: budget ? String(budget) : undefined, tri: sort === "featured" ? undefined : sort };
  const activeCount = [q, karat, budget, sort !== "featured" ? sort : undefined].filter(Boolean).length;

  const href = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    Object.entries({ ...values, ...patch }).forEach(([k, v]) => v && params.set(k, v));
    const s = params.toString();
    return s ? `/boutique?${s}` : "/boutique";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 md:px-8">
      <div className="border-b hairline py-10 text-center md:py-12">
        <p className="eyebrow">{current ? S.collection : S.shop}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{current?.name ?? S.allJewels}</h1>
        {current?.name_ar && locale !== "ar" && <p className="mt-1 font-arabic text-xl text-gold-deep" dir="rtl">{current.name_ar}</p>}
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted">{current?.tagline ?? S.allTagline}</p>
      </div>

      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 py-5 [scrollbar-width:none] md:mx-0 md:px-0" aria-label={S.collection}>
        <Link href={href({ categorie: undefined })} scroll={false} className={`shrink-0 border px-4 py-2 text-xs tracking-[0.14em] uppercase ${!current ? "border-ink bg-ink text-ivory" : "hairline hover:border-ink"}`}>{S.all}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={href({ categorie: c.slug })} scroll={false} className={`shrink-0 whitespace-nowrap border px-4 py-2 text-xs tracking-[0.14em] uppercase ${current?.id === c.id ? "border-ink bg-ink text-ivory" : "hairline hover:border-ink"}`}>
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr] lg:gap-10">
        <aside>
          {/* key : repart des valeurs de l'URL quand on change de catégorie */}
          <ShopFilters key={current?.slug ?? "all"} values={values} activeCount={activeCount} />
        </aside>

        <section>
          <p className="mb-6 text-sm text-muted">{fmt(q ? S.countFor : S.count, { n: products.length, q: q ?? "" })}</p>
          {products.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-3 md:gap-x-6 md:gap-y-12">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <div className="border hairline bg-white p-8 text-center md:p-12">
              <p className="font-serif text-2xl">{S.none}</p>
              <p className="mt-2 text-sm text-muted">{S.noneHint}</p>
              <Link href="/contact" className="btn btn-dark mt-6">{S.custom}</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
