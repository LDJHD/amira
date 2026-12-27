/**
 * Référencement : adresse publique du site et données structurées (schema.org) pour Google.
 * Adresse : NEXT_PUBLIC_SITE_URL si définie (ex. https://amira-aldahab.com), sinon l'URL que Netlify
 * fournit pendant la compilation (URL), sinon le serveur local.
 */
import { SITE } from "./format";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/+$/, "");

export const absoluteUrl = (path: string | null | undefined) =>
  !path ? undefined : /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

/** Sérialisation sûre pour <script type="application/ld+json"> (évite toute fermeture de balise). */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export const OG_IMAGE = "/videos/amira-presente-1.jpg";

export const ORGANIZATION_ID = `${SITE_URL}/#bijouterie`;

export const KEYWORDS = [
  "Amira Al Dahab", "أميرة الدهب", "amira_aldahab", "bijouterie or Égypte", "or 21 carats", "or 18 carats", "lingot or 24 carats",
  "ghawayesh", "shabka", "parure de mariée", "alliances or", "gneih dahab", "ذهب عيار ٢١", "شبكة عروسة", "غوايش ذهب", "سعر الذهب اليوم",
  "Egyptian gold jewellery", "gold price Egypt", "Zamzam Mall", "Nasr City",
];

export { SITE };

/** Le prix suit le cours de l'or : annoncé valable jusqu'au lendemain. */
export function priceValidUntil() {
  return new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
}
