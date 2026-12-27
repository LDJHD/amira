import "server-only";
import { cookies, headers } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, localeInfo, matchAcceptLanguage, type Locale } from "./config";
import { DICTS } from "./dictionaries";
import { fmt, makeFormat } from "./format";
import { getUsdRate } from "@/lib/currency";

/** Langue de la requête : cookie choisi par le visiteur, sinon langue du navigateur, sinon français. */
export async function getLocale(): Promise<Locale> {
  try {
    const c = (await cookies()).get(LOCALE_COOKIE)?.value;
    if (isLocale(c)) return c;
    return matchAcceptLanguage((await headers()).get("accept-language")) ?? DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE; // hors requête (scripts)
  }
}

export async function getI18n(override?: Locale) {
  const locale = override ?? (await getLocale());
  const d = DICTS[locale];
  const usd = await getUsdRate();
  return { locale, d, usd, dir: localeInfo(locale).dir, fmt, ...makeFormat(locale, d, usd) };
}

export type I18n = Awaited<ReturnType<typeof getI18n>>;
