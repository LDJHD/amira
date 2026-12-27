import type { MetadataRoute } from "next";
import { query } from "@/lib/db";
import { PHOTO_CREDITS } from "@/lib/photo-credits";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

// régénéré au plus une fois par heure (nouveaux produits de l'admin)
export const revalidate = 3600;

type Row = { slug: string; image_url: string | null; video_url: string | null; created_at: Date };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1, images: [absoluteUrl("/videos/amira-presente-1.jpg")!] },
    { url: `${SITE_URL}/boutique`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/cours-de-l-or`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/a-propos`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/boutiques`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/guide`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/credits-photos`, changeFrequency: "yearly", priority: 0.1 },
  ];

  try {
    const [categories, products] = await Promise.all([
      query<{ slug: string }>("SELECT slug FROM categories ORDER BY sort_order"),
      query<Row>("SELECT slug, image_url, video_url, created_at FROM products WHERE active = 1 ORDER BY id"),
    ]);
    const stock = new Set(PHOTO_CREDITS.map((c) => c.file));
    for (const c of categories) {
      pages.push({ url: `${SITE_URL}/boutique?categorie=${encodeURIComponent(c.slug)}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
    }
    for (const p of products) {
      const own = Boolean(p.video_url) || Boolean(p.image_url && !stock.has(p.image_url));
      pages.push({
        url: `${SITE_URL}/produit/${encodeURIComponent(p.slug)}`,
        lastModified: p.created_at ? new Date(p.created_at) : now,
        changeFrequency: "weekly",
        // les pièces présentées par Amira passent devant
        priority: own ? 0.9 : 0.7,
        images: p.image_url ? [absoluteUrl(p.image_url)!] : undefined,
      });
    }
  } catch (e) {
    // base injoignable : on publie au moins les pages fixes
    console.error("sitemap :", (e as Error).message);
  }
  return pages;
}
