import type { Metadata } from "next";
import { Amiri, Cairo, Cormorant_Garamond, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import { I18nProvider } from "@/i18n/client";
import { localeInfo } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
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
    title: { default: d.meta.title, template: "%s · Amira Al Dahab" },
    description: d.meta.description,
    openGraph: { siteName: "Amira Al Dahab", locale: localeInfo(locale).og, type: "website" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, d, dir } = await getI18n();
  const fonts = [cormorant, manrope, amiri, cairo, devanagari].map((f) => f.variable).join(" ");
  return (
    <html lang={locale} dir={dir} className={`${fonts} h-full`}>
      <body className="min-h-full flex flex-col">
        <I18nProvider locale={locale} d={d}>{children}</I18nProvider>
      </body>
    </html>
  );
}
