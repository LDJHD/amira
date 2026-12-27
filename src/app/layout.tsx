import type { Metadata, Viewport } from "next";
import { Amiri, Cairo, Cormorant_Garamond, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import { I18nProvider } from "@/i18n/client";
import { localeInfo } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { KEYWORDS, OG_IMAGE, SITE_URL } from "@/lib/seo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "cyrillic"] });
const amiri = Amiri({ variable: "--font-amiri", subsets: ["arabic"], weight: ["400", "700"] });
// polices chargées seulement quand la langue les utilise
const cairo = Cairo({ variable: "--font-cairo", subsets: ["arabic"], preload: false });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"], preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const { d, locale } = await getI18n();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.title, template: "%s · Amira Al Dahab" },
    description: d.meta.description,
    applicationName: "Amira Al Dahab",
    keywords: KEYWORDS,
    authors: [{ name: "Amira Al Dahab", url: "https://www.tiktok.com/@amira_aldahab" }],
    creator: "Amira Al Dahab",
    category: "shopping",
    formatDetection: { telephone: false },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 } },
    openGraph: {
      siteName: "Amira Al Dahab",
      locale: localeInfo(locale).og,
      type: "website",
      url: "/",
      title: d.meta.title,
      description: d.meta.description,
      images: [{ url: OG_IMAGE, width: 540, height: 960, alt: "Amira Al Dahab — أميرة الدهب" }],
    },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description, images: [OG_IMAGE] },
    // vérification Google Search Console : coller le code dans NEXT_PUBLIC_GOOGLE_VERIFICATION
    verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } : undefined,
  };
}

export const viewport: Viewport = { themeColor: "#16120d" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, d, dir, usd } = await getI18n();
  const fonts = [cormorant, manrope, amiri, cairo, devanagari].map((f) => f.variable).join(" ");
  return (
    <html lang={locale} dir={dir} className={`${fonts} h-full`}>
      <body className="min-h-full flex flex-col">
        <I18nProvider locale={locale} d={d} usd={usd}>{children}</I18nProvider>
      </body>
    </html>
  );
}
