// Langues du site. Le français est la langue source (base de données, admin).
export const LOCALES = [
  { code: "fr", label: "Français", intl: "fr-FR", dir: "ltr", og: "fr_FR" },
  { code: "ar", label: "العربية", intl: "ar-EG-u-nu-latn", dir: "rtl", og: "ar_EG" },
  { code: "en", label: "English", intl: "en-GB", dir: "ltr", og: "en_GB" },
  { code: "de", label: "Deutsch", intl: "de-DE", dir: "ltr", og: "de_DE" },
  { code: "it", label: "Italiano", intl: "it-IT", dir: "ltr", og: "it_IT" },
  { code: "es", label: "Español", intl: "es-ES", dir: "ltr", og: "es_ES" },
  { code: "pt", label: "Português (Portugal)", intl: "pt-PT", dir: "ltr", og: "pt_PT" },
  { code: "pt-BR", label: "Português (Brasil)", intl: "pt-BR", dir: "ltr", og: "pt_BR" },
  { code: "ru", label: "Русский", intl: "ru-RU", dir: "ltr", og: "ru_RU" },
  { code: "hi", label: "हिन्दी", intl: "hi-IN", dir: "ltr", og: "hi_IN" },
  { code: "zh", label: "中文（简体）", intl: "zh-CN", dir: "ltr", og: "zh_CN" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "fr";
export const LOCALE_COOKIE = "aa_lang";

export const isLocale = (v: unknown): v is Locale => LOCALES.some((l) => l.code === v);
export const localeInfo = (l: Locale) => LOCALES.find((x) => x.code === l)!;

/** Choisit la meilleure langue d'après l'en-tête Accept-Language du navigateur. */
export function matchAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const wanted = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of wanted) {
    if (tag === "pt-br") return "pt-BR";
    const base = tag.split("-")[0];
    if (base === "pt") return tag.startsWith("pt-br") ? "pt-BR" : "pt";
    if (isLocale(base)) return base;
  }
  return null;
}
