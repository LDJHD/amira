import { localeInfo, type Locale } from "./config";
import type { Dict } from "./dict/fr";

/** Remplace les {variables} d'une chaîne traduite. */
export function fmt(s: string, vars: Record<string, string | number> = {}) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function makeFormat(locale: Locale, d: Dict) {
  const intl = localeInfo(locale).intl;
  const int = new Intl.NumberFormat(intl, { maximumFractionDigits: 0 });
  const dec = new Intl.NumberFormat(intl, { maximumFractionDigits: 2 });
  const dt = new Intl.DateTimeFormat(intl, { dateStyle: "medium", timeStyle: "short" });
  return {
    money: (v: number) => `${int.format(Math.round(v))} ${d.currency}`,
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
