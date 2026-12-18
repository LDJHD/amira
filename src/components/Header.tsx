import Link from "next/link";
import { getRates } from "@/lib/data";
import { fmt, type Format } from "@/i18n/format";
import type { Dict } from "@/i18n/dict/fr";
import { getI18n } from "@/i18n/server";
import CartButton from "./CartButton";
import CartDrawer from "./CartDrawer";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu from "./MobileMenu";

export function navItems(d: Dict) {
  return [
    { href: "/boutique?categorie=colliers-dame", label: d.nav.ladies },
    { href: "/boutique?categorie=colliers-jeune-fille", label: d.nav.girls },
    { href: "/boutique?categorie=bracelets-joncs", label: d.nav.bangles },
    { href: "/boutique?categorie=bagues-alliances", label: d.nav.rings },
    { href: "/boutique?categorie=boucles-oreilles", label: d.nav.earrings },
    { href: "/boutique?categorie=parures-shabka", label: d.nav.shabka },
    { href: "/boutique?categorie=lingots-pieces", label: d.nav.bars },
    { href: "/cours-de-l-or", label: d.nav.rates },
  ];
}

export function Logo({ light = false, label }: { light?: boolean; label: string }) {
  return (
    <Link href="/" dir="ltr" className="flex flex-col items-center leading-none" aria-label={`Amira Al Dahab — ${label}`}>
      <span className={`whitespace-nowrap font-serif text-[16px] font-semibold tracking-[0.14em] min-[400px]:text-[18px] sm:text-[22px] md:text-[26px] md:tracking-[0.22em] ${light ? "text-ivory" : "text-ink"}`} style={{ fontFamily: "var(--font-cormorant), serif" }}>
        AMIRA <span className="gold-text">AL DAHAB</span>
      </span>
      <span className={`mt-1 font-arabic text-[13px] md:text-[15px] ${light ? "text-gold-light" : "text-gold-deep"}`}>أميرة الدهب</span>
    </Link>
  );
}

async function Ticker({ d, f }: { d: Dict; f: Format }) {
  let rates: Awaited<ReturnType<typeof getRates>> = [];
  try { rates = await getRates(); } catch { /* base indisponible */ }
  const items = [
    ...rates.map((r) => fmt(d.ticker.rate, { k: r.karat, p: f.money(r.sell_per_gram) })),
    d.ticker.shipping,
    d.ticker.buyback,
    d.ticker.engraving,
  ];
  const row = items.map((t, i) => (
    <span key={i} className="flex items-center gap-8 whitespace-nowrap">
      <span>{t}</span>
      <span className="text-gold">◆</span>
    </span>
  ));
  // le bandeau défile toujours dans le même sens, y compris en arabe
  return (
    <div dir="ltr" className="overflow-hidden bg-ink py-2 text-[11px] font-medium tracking-[0.16em] text-ivory/90 uppercase">
      <div className="ticker flex w-max gap-8 pr-8">
        {row}
        {row}
      </div>
    </div>
  );
}

export default async function Header() {
  const i18n = await getI18n();
  const { d } = i18n;
  const nav = navItems(d);
  return (
    <header className="sticky top-0 z-40">
      <Ticker d={d} f={i18n} />
      <div className="border-b hairline bg-ivory/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-3 sm:px-4 sm:py-4 md:px-8">
          <div className="flex items-center gap-5">
            <MobileMenu nav={nav} />
            <Link href="/boutique" className="hidden text-[12px] font-semibold tracking-[0.18em] uppercase hover:text-gold-deep lg:inline">
              {d.nav.shop}
            </Link>
            <Link href="/boutiques" className="hidden text-[12px] font-semibold tracking-[0.18em] uppercase hover:text-gold-deep xl:inline">
              {d.nav.addresses}
            </Link>
            <Link href="/a-propos" className="hidden text-[12px] font-semibold tracking-[0.18em] uppercase hover:text-gold-deep xl:inline">
              {d.nav.about}
            </Link>
          </div>
          <Logo label={d.nav.home} />
          <div className="flex items-center justify-end gap-3.5 sm:gap-4">
            <Link href="/boutique" aria-label={d.nav.search} className="hidden hover:text-gold-deep sm:inline">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </Link>
            <Link href="/suivi" aria-label={d.nav.track} className="hidden hover:text-gold-deep md:inline">
              <svg viewBox="0 0 24 24" className="flip-rtl h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
            </Link>
            <LanguageSwitcher />
            <CartButton />
          </div>
        </div>
        <nav className="hidden border-t hairline lg:block">
          <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-1 px-8 py-3 xl:gap-x-9">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="whitespace-nowrap text-[12px] font-medium tracking-[0.16em] uppercase text-ink-soft transition hover:text-gold-deep">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <CartDrawer />
    </header>
  );
}
