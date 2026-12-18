// Outils partagés par db-setup (création complète) et db-sync (mise à jour sans perte).
import type { SeedProduct } from "../db/seed-data";

export function slugify(s: string) {
  return s
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[«»'’,()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function q(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "1" : "0";
  return "'" + String(v).replace(/\\/g, "\\\\").replace(/'/g, "''") + "'";
}

export const PRODUCT_COLUMNS =
  "slug, sku, name, name_ar, category_id, karat, weight_g, making_per_gram, description, size_info, options, art, image_url, video_url, stock, is_featured, is_new";

export function productValues(p: SeedProduct): string {
  return `(${q(slugify(p.name))}, ${q(p.sku)}, ${q(p.name)}, ${q(p.name_ar)}, (SELECT id FROM categories WHERE slug = ${q(p.cat)}), ${p.karat}, ${p.weight}, ${p.making}, ${q(p.desc)}, ${q(p.size ?? null)}, ${q(p.options?.length ? JSON.stringify(p.options) : null)}, ${q(p.art)}, ${q(p.image ?? null)}, ${q(p.video ?? null)}, ${p.stock ?? 5}, ${p.featured ? 1 : 0}, ${p.isNew ? 1 : 0})`;
}
