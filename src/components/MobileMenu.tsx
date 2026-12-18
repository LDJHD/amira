"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { LanguageGrid } from "./LanguageSwitcher";

export default function MobileMenu({ nav }: { nav: { href: string; label: string }[] }) {
  const { d } = useI18n();
  const [open, setOpen] = useState(false);
  const links = [{ href: "/boutique", label: d.nav.allShop }, ...nav, { href: "/a-propos", label: d.nav.about }, { href: "/boutiques", label: d.nav.addresses }, { href: "/suivi", label: d.nav.track }, { href: "/contact", label: d.nav.contact }];
  return (
    <>
      <button type="button" className="lg:hidden" aria-label={d.nav.menu} aria-expanded={open} onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" className="flip-rtl h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={d.nav.menu}>
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-ivory p-6">
            <button type="button" className="self-end text-3xl leading-none" aria-label={d.nav.close} onClick={() => setOpen(false)}>×</button>
            <ul className="mt-4 space-y-1">
              {links.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={() => setOpen(false)} className="block border-b hairline py-3 font-serif text-xl">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 pb-4">
              <LanguageGrid onDone={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
