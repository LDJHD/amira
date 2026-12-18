"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LOCALES, type Locale } from "@/i18n/config";
import { setLocale } from "@/i18n/actions";
import { useI18n } from "@/i18n/client";

function Globe({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

function useChangeLocale() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const change = (code: Locale) =>
    start(async () => {
      await setLocale(code);
      router.refresh();
    });
  return { change, pending };
}

/** Menu déroulant de l'en-tête. */
export default function LanguageSwitcher() {
  const { locale, d } = useI18n();
  const { change, pending } = useChangeLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={d.nav.language}
        className={`flex items-center gap-1.5 hover:text-gold-deep ${pending ? "opacity-50" : ""}`}
      >
        <Globe />
        <span className="hidden text-[11px] font-semibold uppercase sm:inline">{locale === "pt-BR" ? "BR" : locale}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={d.nav.language}
          className="absolute end-0 top-full z-50 mt-3 max-h-[70vh] w-56 overflow-y-auto border hairline bg-ivory py-1 shadow-xl"
        >
          {LOCALES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === locale}
                lang={l.code}
                dir={l.dir}
                onClick={() => { setOpen(false); if (l.code !== locale) change(l.code); }}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-sm hover:bg-cream ${l.code === locale ? "font-semibold text-gold-deep" : ""}`}
              >
                <span>{l.label}</span>
                {l.code === locale && <span aria-hidden>✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Grille de langues pour le menu mobile. */
export function LanguageGrid({ onDone }: { onDone?: () => void }) {
  const { locale, d } = useI18n();
  const { change, pending } = useChangeLocale();
  return (
    <div className={pending ? "opacity-60" : ""}>
      <p className="label flex items-center gap-2"><Globe className="h-4 w-4" /> {d.nav.language}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {LOCALES.map((l) => (
          <button
            key={l.code}
            type="button"
            lang={l.code}
            dir={l.dir}
            onClick={() => { if (l.code !== locale) change(l.code); onDone?.(); }}
            className={`border px-3 py-2 text-start text-sm ${l.code === locale ? "border-ink bg-ink text-ivory" : "hairline bg-white"}`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}
