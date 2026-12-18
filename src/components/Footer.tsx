import Link from "next/link";
import { SITE, whatsappLink } from "@/lib/format";
import { getI18n } from "@/i18n/server";
import { Logo } from "./Header";

export default async function Footer() {
  const { d } = await getI18n();
  const F = d.footer;
  const cats = [
    ["colliers-dame", F.cats.ladies],
    ["colliers-jeune-fille", F.cats.girls],
    ["bracelets-joncs", F.cats.bangles],
    ["bagues-alliances", F.cats.rings],
    ["parures-shabka", F.cats.shabka],
    ["lingots-pieces", F.cats.bars],
  ];
  return (
    <footer className="mt-auto bg-ink text-ivory/80">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 md:gap-12 md:px-8 md:py-16 lg:grid-cols-4">
        <div>
          <div className="flex sm:block"><Logo light label={d.nav.home} /></div>
          <p className="mt-6 text-sm leading-relaxed text-ivory/60">{F.about}</p>
          <div className="mt-6 flex gap-3">
            <a href={SITE.tiktok} target="_blank" rel="noreferrer" className="border border-ivory/25 px-3 py-2 text-[11px] tracking-[0.16em] uppercase hover:border-gold hover:text-gold-light">TikTok</a>
            <a href={whatsappLink(d.whatsapp.info)} target="_blank" rel="noreferrer" className="border border-ivory/25 px-3 py-2 text-[11px] tracking-[0.16em] uppercase hover:border-gold hover:text-gold-light">WhatsApp</a>
          </div>
        </div>
        <div>
          <h3 className="eyebrow !text-gold-light">{F.shop}</h3>
          <ul className="mt-5 space-y-2.5 text-sm">
            {cats.map(([slug, label]) => (
              <li key={slug}><Link href={`/boutique?categorie=${slug}`} className="hover:text-gold-light">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow !text-gold-light">{F.service}</h3>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li><Link href="/a-propos" className="hover:text-gold-light">{d.nav.about}</Link></li>
            <li><Link href="/cours-de-l-or" className="hover:text-gold-light">{F.ratesLink}</Link></li>
            <li><Link href="/suivi" className="hover:text-gold-light">{d.nav.track}</Link></li>
            <li><Link href="/contact" className="hover:text-gold-light">{d.nav.contact}</Link></li>
            <li><Link href="/guide" className="hover:text-gold-light">{F.guideLink}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow !text-gold-light">{F.stores}</h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li><p className="text-ivory">{F.store1}</p><p className="text-ivory/55">{F.store1b}</p></li>
            <li><p className="text-ivory">{F.store2}</p><p className="text-ivory/55">{F.store2b}</p></li>
            <li><Link href="/boutiques" className="text-gold-light underline-offset-4 hover:underline">{F.plans} {d.arrow}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 pb-20 text-xs text-ivory/45 md:flex-row md:justify-between md:px-8 md:pb-6">
          <p>© {new Date().getFullYear()} {SITE.name} — {SITE.nameAr}. {F.rights}</p>
          <p>{F.legal} · <Link href="/credits-photos" className="underline-offset-4 hover:underline">{F.credits}</Link></p>
        </div>
      </div>
    </footer>
  );
}
