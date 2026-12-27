import type { Metadata } from "next";
import Link from "next/link";
import JewelArt from "@/components/JewelArt";
import ProductCard from "@/components/ProductCard";
import VideoCard from "@/components/VideoCard";
import HeroVideos from "@/components/HeroVideos";
import { getCategories, getFeatured, getRates, getStores, getWithVideo, videoCover } from "@/lib/data";
import { SITE } from "@/lib/format";
import { FREE_SHIPPING_FROM } from "@/lib/pricing";
import { getI18n } from "@/i18n/server";
import { absoluteUrl, jsonLdString, OG_IMAGE, ORGANIZATION_ID, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [rates, categories, featured, stores, reels, i18n] = await Promise.all([getRates(), getCategories(), getFeatured(8), getStores(), getWithVideo(4), getI18n()]);
  const { d, fmt, money, dateTime, locale } = i18n;
  const H = d.home;
  const g = d.common.perGram;
  const r21 = rates.find((r) => r.karat === 21);
  const exampleWeight = 10;
  const exampleMaking = 150;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "JewelryStore",
      "@id": ORGANIZATION_ID,
      name: "Amira Al Dahab",
      alternateName: ["أميرة الدهب", "amira_aldahab"],
      description: d.meta.description,
      url: SITE_URL,
      logo: absoluteUrl("/images/amira/logo.jpg"),
      image: [absoluteUrl("/images/amira/vitrine.jpg"), absoluteUrl(OG_IMAGE)],
      priceRange: "$$",
      currenciesAccepted: "USD, EGP",
      paymentAccepted: "Cash, Credit Card",
      areaServed: { "@type": "Country", name: "Egypt" },
      sameAs: [SITE.tiktok],
      address: stores[0] ? { "@type": "PostalAddress", streetAddress: stores[0].address, addressLocality: stores[0].city, addressCountry: "EG" } : undefined,
      department: stores.map((s) => ({
        "@type": "JewelryStore",
        name: `Amira Al Dahab — ${s.name}`,
        address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: s.city, addressCountry: "EG" },
        hasMap: s.map_url ?? undefined,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Amira Al Dahab",
      url: SITE_URL,
      inLanguage: locale,
      publisher: { "@id": ORGANIZATION_ID },
      potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/boutique?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {/* ——— HERO */}
      <section className="relative overflow-hidden bg-ink text-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:py-16 md:grid-cols-2 md:px-8 md:py-24">
          <div className="min-w-0">
            <p className="eyebrow !text-gold-light">{H.eyebrow}</p>
            <h1 className="mt-5 font-serif text-[2.4rem] leading-[1.08] sm:text-5xl lg:text-7xl">
              {H.title1} <em className="gold-text not-italic">{H.title2}</em>,<br />{H.title3}
            </h1>
            {locale !== "ar" && <p className="mt-4 font-arabic text-xl text-gold-light md:text-2xl" dir="rtl">ذهب عيار ١٨ و٢١ و٢٤ — بسعر اليوم</p>}
            <p className="mt-6 max-w-lg text-ivory/70">{H.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#selection" className="btn btn-gold">{H.ctaShop}</a>
              <Link href="/boutique?categorie=parures-shabka" className="btn btn-light">{H.ctaShabka}</Link>
            </div>
            {r21 && (
              <p className="mt-8 text-xs tracking-[0.16em] text-ivory/50 uppercase">
                {H.todayRate} <span className="text-gold-light">{money(r21.sell_per_gram)} {g}</span>
              </p>
            )}
          </div>
          <div className="order-first px-6 sm:px-10 md:order-none md:px-0">
            <HeroVideos
              clips={[
                { src: "/videos/amira-presente-1.mp4", poster: "/videos/amira-presente-1.jpg" },
                { src: "/videos/amira-presente-2.mp4", poster: "/videos/amira-presente-2.jpg" },
              ]}
              label={H.heroVideo}
              soundOn={H.soundOn}
              soundOff={H.soundOff}
              other={H.otherVideo}
            />
          </div>
        </div>
      </section>

      {/* ——— COURS DU JOUR */}
      <section className="border-b hairline bg-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-px bg-sand sm:grid-cols-3 lg:grid-cols-4">
          {rates.map((r) => (
            <div key={r.karat} className="bg-cream px-6 py-6 md:py-7">
              <p className="eyebrow">{fmt(H.rateLabel, { k: r.karat })}</p>
              <p className="mt-2 font-serif text-3xl">{money(r.sell_per_gram)}<span className="text-base text-muted"> {g}</span></p>
              <p className="mt-1 text-xs text-muted">{fmt(H.buyback, { p: money(r.buy_per_gram) })}</p>
            </div>
          ))}
          <div className="flex flex-col justify-center bg-cream px-6 py-6 sm:col-span-3 md:py-7 lg:col-span-1">
            <p className="text-xs text-muted">{fmt(H.updated, { d: rates[0] ? dateTime(rates[0].updated_at) : "—" })}</p>
            <Link href="/cours-de-l-or" className="mt-2 text-sm font-semibold tracking-wide text-gold-deep underline-offset-4 hover:underline">
              {H.history} {d.arrow}
            </Link>
          </div>
        </div>
      </section>

      {/* ——— CATÉGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20">
        <div className="flex flex-col items-center text-center">
          <p className="eyebrow">{H.universes}</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{H.universesTitle}</h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:mt-12 md:gap-6 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/boutique?categorie=${c.slug}`} className={`group relative block overflow-hidden bg-cream ${i === 0 ? "col-span-2" : ""}`}>
              <div className={`shine h-full ${i === 0 ? "aspect-[5/3] sm:aspect-[5/2]" : "aspect-[4/5] sm:aspect-[5/4]"}`}>
                {c.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image_url} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                ) : (
                  <JewelArt art={c.art === "earrings" ? "earrings-drop" : c.art} uid={`cat${c.id}`} className="h-full w-full transition duration-700 group-hover:scale-105" />
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent p-3 pt-12 text-ivory sm:p-5 sm:pt-16">
                {locale !== "ar" && <p className="font-arabic text-sm text-gold-light" dir="rtl">{c.name_ar}</p>}
                <h3 className="font-serif text-xl leading-tight sm:text-2xl md:text-3xl">{c.name}</h3>
                <p className="mt-1 hidden text-xs text-ivory/70 md:block">{c.tagline} · {fmt(H.models, { n: c.product_count ?? 0 })}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ——— SÉLECTION */}
      <section id="selection" className="scroll-mt-24 bg-white/60 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{H.must}</p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{H.selection}</h2>
            </div>
            <Link href="/boutique" className="btn btn-outline">{H.allShop}</Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:mt-12 md:grid-cols-4 md:gap-x-6 md:gap-y-12">
            {featured.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* ——— VIDÉOS DE LA BOUTIQUE */}
      {reels.length > 0 && (
        <section className="bg-ink py-16 text-ivory md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow !text-gold-light">{H.reelsEyebrow}</p>
                <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{H.reelsTitle}</h2>
                <p className="mt-3 text-ivory/70">{H.reelsText}</p>
              </div>
              <Link href="/a-propos" className="btn btn-light">{d.nav.about}</Link>
            </div>
            <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
              {reels.map((p) => (
                <div key={p.id} className="w-[62vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none">
                  <VideoCard src={p.video_url!} cover={videoCover(p)} label={p.name} playLabel={H.reelsPlay} />
                  <Link href={`/produit/${p.slug}`} className="mt-3 block hover:text-gold-light">
                    <span className="block font-serif text-xl leading-snug">{p.name}</span>
                    <span className="mt-1 block text-sm text-ivory/70">
                      {p.options.length > 1 && <span className="me-1 text-xs">{d.common.from}</span>}
                      {money(p.from_price)} · {p.karat}K
                    </span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— TRANSPARENCE PRIX */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 md:grid-cols-2 md:gap-12 md:px-8 md:py-20">
        <div>
          <p className="eyebrow">{H.transparent}</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{H.transparentTitle}</h2>
          <p className="mt-5 text-ink-soft">{H.transparentText}</p>
          <Link href="/guide" className="mt-8 inline-block text-sm font-semibold tracking-wide text-gold-deep underline-offset-4 hover:underline">{H.readGuide} {d.arrow}</Link>
        </div>
        {r21 && (
          <div className="border hairline bg-white p-6 sm:p-8 md:p-10">
            <p className="eyebrow">{fmt(H.example, { w: exampleWeight })}</p>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt>{H.rate21}</dt><dd>{money(r21.sell_per_gram)} {g}</dd></div>
              <div className="flex justify-between gap-4"><dt>{H.making}</dt><dd>{money(exampleMaking)} {g}</dd></div>
              <div className="border-t hairline pt-3"><dt>{exampleWeight} g × ({money(r21.sell_per_gram)} + {money(exampleMaking)})</dt></div>
              <div className="flex flex-wrap justify-between gap-x-4 font-serif text-3xl"><dt>{H.price}</dt><dd className="text-gold-deep">{money(exampleWeight * (Number(r21.sell_per_gram) + exampleMaking))}</dd></div>
            </dl>
          </div>
        )}
      </section>

      {/* ——— DOUBLE BANNIÈRE */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 pb-16 sm:gap-6 md:grid-cols-2 md:px-8 md:pb-20">
        <Link href="/boutique?categorie=parures-shabka" className="group relative grid min-h-[320px] overflow-hidden bg-emerald text-ivory md:min-h-[380px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/site/banner-parures.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald via-emerald/50 to-transparent" />
          <div className="relative self-end p-6 sm:p-8 md:p-10">
            {locale !== "ar" && <p className="font-arabic text-xl text-gold-light" dir="rtl">شبكة العروسة</p>}
            <h3 className="mt-1 font-serif text-3xl sm:text-4xl">{H.bannerShabkaTitle}</h3>
            <p className="mt-2 max-w-sm text-sm text-ivory/75">{H.bannerShabkaText}</p>
            <span className="btn btn-light mt-6">{H.bannerShabkaCta}</span>
          </div>
        </Link>
        <Link href="/boutique?categorie=lingots-pieces" className="group relative grid min-h-[320px] overflow-hidden bg-ink text-ivory md:min-h-[380px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/site/banner-lingots.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
          <div className="relative self-end p-6 sm:p-8 md:p-10">
            {locale !== "ar" && <p className="font-arabic text-xl text-gold-light" dir="rtl">سبائك وجنيهات</p>}
            <h3 className="mt-1 font-serif text-3xl sm:text-4xl">{H.bannerSaveTitle}</h3>
            <p className="mt-2 max-w-sm text-sm text-ivory/75">{H.bannerSaveText}</p>
            <span className="btn btn-light mt-6">{H.bannerSaveCta}</span>
          </div>
        </Link>
      </section>

      {/* ——— SERVICES */}
      <section className="border-y hairline bg-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-12 sm:grid-cols-2 md:gap-10 md:px-8 md:py-14 lg:grid-cols-4">
          {H.services.map((s) => (
            <div key={s.t}>
              <p className="font-serif text-2xl">{s.t}</p>
              <p className="mt-2 text-sm text-ink-soft">{fmt(s.d, { free: money(FREE_SHIPPING_FROM) })}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ——— BOUTIQUES + TIKTOK */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 md:px-8 md:py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        <div>
          <p className="eyebrow">{H.visit}</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{H.ourStores}</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            {stores.map((s) => (
              <div key={s.id} className="border hairline bg-white p-6">
                {locale !== "ar" && <p className="font-arabic text-gold-deep" dir="rtl">{s.name_ar}</p>}
                <h3 className="font-serif text-2xl">{s.name}</h3>
                <p className="mt-3 text-sm">{s.address}, {s.city}</p>
                {s.landmark && <p className="text-sm text-muted">{s.landmark}</p>}
                {s.hours && <p className="mt-3 text-xs tracking-wide text-muted uppercase">{s.hours}</p>}
                {s.map_url && <a href={s.map_url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-semibold text-gold-deep underline-offset-4 hover:underline">{d.common.directions} {d.arrow}</a>}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center bg-ink p-7 text-ivory sm:p-10">
          <p className="eyebrow !text-gold-light" dir="ltr">@amira_aldahab</p>
          <h3 className="mt-3 font-serif text-3xl sm:text-4xl">{H.videoTitle}</h3>
          <p className="mt-3 text-ivory/70">{H.videoText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={SITE.tiktok} target="_blank" rel="noreferrer" className="btn btn-gold">{H.followTiktok}</a>
            <Link href="/contact" className="btn btn-light">{H.bookVisit}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
