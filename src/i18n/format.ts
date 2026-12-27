import { localeInfo, type Locale } from "./config";
import type { Dict } from "./dict/fr";

/** Remplace les {variables} d'une chaîne traduite. */
export function fmt(s: string, vars: Record<string, string | number> = {}) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * usd : livres égyptiennes pour 1 dollar. Fourni → les montants (calculés en EGP) sont affichés en dollars ;
 * absent (admin) → affichés en EGP.
 */
export function makeFormat(locale: Locale, d: Dict, usd?: number) {
  const intl = localeInfo(locale).intl;
  const int = new Intl.NumberFormat(intl, { maximumFractionDigits: 0 });
  const dollars = new Intl.NumberFormat(intl, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const cents = new Intl.NumberFormat(intl, { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  /** montant en EGP → montant affiché (dollars si un taux est connu) */
  const toShown = (egp: number) => (usd ? egp / usd : egp);
  const dec = new Intl.NumberFormat(intl, { maximumFractionDigits: 2 });
  const dt = new Intl.DateTimeFormat(intl, { dateStyle: "medium", timeStyle: "short" });
  return {
    money: (v: number) => {
      if (!usd) return `${int.format(Math.round(v))} EGP`;
      const x = toShown(v);
      // petits montants (façon au gramme…) : avec les cents
      return Math.abs(x) < 100 ? cents.format(x) : dollars.format(Math.round(x));
    },
    /** taux affiché (EGP pour 1 $), ou null en EGP */
    usdRate: usd ?? null,
    toShown,
    grams: (v: number) => `${dec.format(v)} ${d.common.perGram.replace(/^\/\s*/, "")}`,
    num: (v: number) => int.format(v),
    dateTime: (x: Date | string) => dt.format(new Date(x)),
    /** Libellé d'une mesure (« Taille 54 », « Ø 6,5 cm ») dans la langue affichée. */
    option: (label: string) =>
      label
        .replace(/^Taille\b/, d.options.size)
        .replace(/\(bébé\)/, `(${d.options.baby})`)
        .replace(/\d+,\d+/g, (n) => dec.format(Number(n.replace(",", ".")))),
  };
}

export type Format = ReturnType<typeof makeFormat>;
