import Link from "next/link";
import type { Metadata } from "next";
import JewelArt from "@/components/JewelArt";
import VideoCard from "@/components/VideoCard";
import { getCategories } from "@/lib/data";
import { SITE } from "@/lib/format";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { d } = await getI18n();
  return { title: d.meta.about, description: d.about.lead, alternates: { canonical: "/a-propos" } };
}

const GALLERY = ["/images/amira/vitrine.jpg", "/images/amira/certificat.jpg", "/images/amira/lingots.jpg", "/images/amira/comptoir.jpg"];

export default async function AboutPage() {
  const [categories, { d, locale }] = await Promise.all([getCategories(), getI18n()]);
  const A = d.about;

  return (
    <>
      {/* ——— PORTRAIT */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 md:grid-cols-[1.1fr_1fr] md:gap-14 md:px-8 md:py-20">
          <div className="order-2 md:order-1">
            <p className="eyebrow">{A.eyebrow}</p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{A.title}</h1>
            {locale !== "ar" && <p className="mt-2 font-arabic text-2xl text-gold-deep" dir="rtl">أميرة الدهب</p>}
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">{A.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/boutique" className="btn btn-dark">{A.ctaShop}</Link>
              <a href={SITE.tiktok} target="_blank" rel="noreferrer" className="btn btn-outline" dir="ltr">{A.ctaTiktok}</a>
            </div>
          </div>
          <div className="relative order-1 mx-auto w-full max-w-md md:order-2">
            <div className="absolute -inset-3 border hairline sm:-inset-4" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/amira/portrait.jpg" alt={A.portraitAlt} className="relative aspect-[4/5] w-full object-cover object-top" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/amira/logo.jpg" alt="Amira Gold" className="absolute -bottom-6 end-3 w-24 border-4 border-ivory shadow-lg sm:-end-6 sm:w-32" />
          </div>
        </div>
      </section>

      {/* ——— HISTOIRE */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 md:grid-cols-[1fr_1.2fr] md:gap-14 md:px-8 md:py-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/amira/clientes.jpg" alt={A.clientsAlt} className="aspect-[4/5] w-full object-cover" loading="lazy" />
        <div className="self-center">
          <p className="eyebrow">{A.storyEyebrow}</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{A.storyTitle}</h2>
          <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
            {A.story.map((t, i) => <p key={i}>{t}</p>)}
          </div>
        </div>
      </section>

      {/* ——— PROMESSE */}
      <section className="bg-ink px-4 py-14 text-center text-ivory md:py-20">
        <p className="eyebrow !text-gold-light">{A.promiseEyebrow}</p>
        <p className="mx-auto mt-4 max-w-3xl font-serif text-2xl leading-snug sm:text-3xl md:text-4xl">« {A.promise} »</p>
      </section>

      {/* ——— VALEURS */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20">
        <p className="eyebrow">{A.valuesEyebrow}</p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{A.valuesTitle}</h2>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {A.values.map((v, i) => (
            <div key={i} className="border hairline bg-white p-6">
              <span className="font-serif text-3xl text-gold-deep">0{i + 1}</span>
              <h3 className="mt-3 font-serif text-2xl">{v.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{v.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ——— CE QU'ELLE VEND */}
      <section className="bg-white/60 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="max-w-3xl">
            <p className="eyebrow">{A.sellsEyebrow}</p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{A.sellsTitle}</h2>
            <p className="mt-4 leading-relaxed text-ink-soft">{A.sellsText}</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-7">
            {categories.map((c) => (
              <Link key={c.id} href={`/boutique?categorie=${c.slug}`} className="group block">
                <div className="aspect-square overflow-hidden bg-cream">
                  {c.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" loading="lazy" />
                  ) : (
                    <JewelArt art={c.art} uid={`a${c.id}`} className="h-full w-full" />
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold group-hover:text-gold-deep">{c.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ——— GALERIE */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-20">
        <p className="eyebrow">{A.galleryEyebrow}</p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl">{A.galleryTitle}</h2>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          <div className="row-span-2">
            <VideoCard src="/videos/boutique.mp4" cover="/videos/boutique.jpg" label={A.videoLabel} playLabel={d.home.reelsPlay} />
          </div>
          {GALLERY.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={A.galleryAlt[i]} className="aspect-square h-full w-full object-cover" loading="lazy" />
          ))}
        </div>
      </section>

      {/* ——— VISITE */}
      <section className="border-t hairline bg-cream">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 md:flex-row md:items-center md:px-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl">{A.visitTitle}</h2>
            <p className="mt-2 text-ink-soft">{A.visitText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/boutiques" className="btn btn-dark">{A.visitCta}</Link>
            <Link href="/contact" className="btn btn-outline">{d.home.bookVisit}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
