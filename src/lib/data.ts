import "server-only";
import { query, queryOne } from "./db";
import { priceOf, type Rates } from "./pricing";
import { contentFor } from "@/i18n/content";
import { getLocale } from "@/i18n/server";
import { PHOTO_CREDITS } from "./photo-credits";
import { getUsdRate } from "./currency";

export type GoldRate = { karat: number; sell_per_gram: number; buy_per_gram: number; updated_at: Date };
export type Category = { id: number; slug: string; name: string; name_ar: string | null; tagline: string | null; art: string; image_url: string | null; sort_order: number; product_count?: number };
export type ProductRow = {
  id: number; slug: string; sku: string; name: string; name_ar: string | null;
  category_id: number; category_slug: string; category_name: string;
  karat: number; weight_g: number; making_per_gram: number; fixed_price: number | null;
  description: string | null; size_info: string | null; options: unknown; art: string; image_url: string | null; video_url: string | null;
  stock: number; is_featured: number; is_new: number; active: number; created_at: Date;
};
/** Une « mesure » : longueur, taille ou diamètre, avec son poids et son prix au cours du jour. */
export type ProductOption = { label: string; weight: number; price: number; metal: number; making: number };
export type Product = Omit<ProductRow, "options"> & {
  /** nom français d'origine (enregistré sur les commandes) */
  base_name: string;
  price: number; rate: number; metal: number; making: number;
  options: ProductOption[];
  /** mesure affichée par défaut (null si l'article n'a pas de mesures) */
  default_option: string | null;
  /** prix le plus bas parmi les mesures */
  from_price: number;
  /** pièce présentée par Amira elle-même (sa photo ou sa vidéo, pas une photo d'illustration) : affichée en priorité */
  is_amira: boolean;
};
export type Store = { id: number; name: string; name_ar: string | null; city: string; address: string; landmark: string | null; hours: string | null; phone: string | null; map_url: string | null };

export async function getRates(): Promise<GoldRate[]> {
  return query<GoldRate>("SELECT * FROM gold_rates ORDER BY karat DESC");
}

export async function getRateMap(): Promise<Rates> {
  const rows = await getRates();
  return Object.fromEntries(rows.map((r) => [r.karat, Number(r.sell_per_gram)]));
}

/** Lit la colonne JSON `options` (mysql2 la renvoie déjà parsée, ou en texte selon le serveur). */
export function parseOptions(raw: unknown): { label: string; weight: number }[] {
  let v = raw;
  if (typeof v === "string") { try { v = JSON.parse(v); } catch { return []; } }
  if (!Array.isArray(v)) return [];
  return v
    .map((o) => ({ label: String(o?.label ?? "").trim().slice(0, 60), weight: Number(o?.weight) }))
    .filter((o) => o.label && Number.isFinite(o.weight) && o.weight > 0);
}

async function withPrice(rows: ProductRow[], rates: Rates): Promise<Product[]> {
  const locale = await getLocale();
  const tr = contentFor(locale);
  return rows.map(({ options: raw, ...row }) => {
    const x = tr?.p[row.sku];
    const p = {
      ...row,
      base_name: row.name,
      // en arabe, le nom arabe saisi dans l'admin prime ; sinon la traduction du catalogue
      name: (locale === "ar" && row.name_ar) || x?.[0] || row.name,
      description: x?.[1] ?? row.description,
      size_info: row.size_info ? (x?.[2] ?? row.size_info) : null,
      category_name: tr?.c[row.category_slug]?.[0] ?? row.category_name,
    };
    const options = parseOptions(raw).map((o) => {
      const b = priceOf({ ...p, weight_g: o.weight }, rates);
      return { label: o.label, weight: o.weight, price: b.total, metal: b.metal, making: b.making };
    });
    const def = options.find((o) => o.weight === Number(p.weight_g)) ?? options[0];
    const weight_g = def ? def.weight : Number(p.weight_g);
    const b = priceOf({ ...p, weight_g }, rates);
    const from_price = options.length ? Math.min(...options.map((o) => o.price)) : b.total;
    return { ...p, weight_g, options, default_option: def?.label ?? null, from_price, price: b.total, rate: b.rate, metal: b.metal, making: b.making, is_amira: isAmira(p) };
  });
}

/** Retrouve une mesure d'un produit (ou la mesure par défaut si absente / inconnue). */
export function optionOf(p: Product, label: string | null | undefined): ProductOption | null {
  if (!p.options.length) return null;
  return p.options.find((o) => o.label === label) ?? p.options.find((o) => o.label === p.default_option) ?? p.options[0];
}

/** Photos d'illustration sous licence libre : un article qui n'a que ça n'est pas « présenté par Amira ». */
const STOCK_PHOTOS = new Set(PHOTO_CREDITS.map((c) => c.file));
function isAmira(r: { image_url: string | null; video_url: string | null }) {
  return Boolean(r.video_url) || Boolean(r.image_url && !STOCK_PHOTOS.has(r.image_url));
}
/** Tri stable : les pièces d'Amira d'abord, l'ordre d'origine ensuite. */
function amiraFirst<T extends { is_amira: boolean }>(list: T[]): T[] {
  return list.map((p, i) => [p, i] as const).sort((a, b) => Number(b[0].is_amira) - Number(a[0].is_amira) || a[1] - b[1]).map(([p]) => p);
}

const BASE = `SELECT p.*, c.slug AS category_slug, c.name AS category_name
              FROM products p JOIN categories c ON c.id = p.category_id`;

async function localizeCategories<T extends Category>(rows: T[]): Promise<T[]> {
  const locale = await getLocale();
  const tr = contentFor(locale);
  return rows.map((c) => {
    const x = tr?.c[c.slug];
    return { ...c, name: (locale === "ar" && c.name_ar) || x?.[0] || c.name, tagline: x?.[1] ?? c.tagline };
  });
}

export async function getCategories(): Promise<Category[]> {
  return localizeCategories(await query<Category>(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.active = 1) AS product_count
     FROM categories c ORDER BY c.sort_order, c.name`
  ));
}

export async function getCategory(slug: string) {
  const c = await queryOne<Category>("SELECT * FROM categories WHERE slug = ?", [slug]);
  return c ? (await localizeCategories([c]))[0] : null;
}

export type ProductFilters = {
  category?: string;
  karat?: number;
  q?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "weight-asc" | "weight-desc" | "new";
  /** budget maximum, en dollars */
  maxPrice?: number;
};

export async function getProducts(f: ProductFilters = {}): Promise<Product[]> {
  const where = ["p.active = 1"];
  const params: unknown[] = [];
  if (f.category) { where.push("c.slug = ?"); params.push(f.category); }
  if (f.karat) { where.push("p.karat = ?"); params.push(f.karat); }
  const rows = await query<ProductRow>(`${BASE} WHERE ${where.join(" AND ")} ORDER BY p.is_featured DESC, c.sort_order, p.id`, params);
  let list = await withPrice(rows, await getRateMap());
  if (f.q) {
    // recherche dans la langue affichée, en français et en arabe (sans accents ni casse)
    const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const q = norm(f.q);
    list = list.filter((p) => [p.name, p.base_name, p.name_ar, p.sku, p.description, p.category_name].some((v) => norm(v).includes(q)));
  }
  if (f.maxPrice) {
    const max = f.maxPrice * (await getUsdRate()); // prix calculés en EGP
    list = list.filter((p) => p.from_price <= max);
  }
  switch (f.sort) {
    case undefined:
    case "featured": list = amiraFirst(list); break;
    case "price-asc": list.sort((a, b) => a.from_price - b.from_price); break;
    case "price-desc": list.sort((a, b) => b.from_price - a.from_price); break;
    case "weight-asc": list.sort((a, b) => a.weight_g - b.weight_g); break;
    case "weight-desc": list.sort((a, b) => b.weight_g - a.weight_g); break;
    case "new": list.sort((a, b) => b.is_new - a.is_new || +new Date(b.created_at) - +new Date(a.created_at)); break;
  }
  return list;
}

/** Sélection de l'accueil : d'abord les pièces présentées par Amira (mises en avant en premier), puis les autres incontournables. */
export async function getFeatured(limit = 8) {
  const rows = await query<ProductRow>(`${BASE} WHERE p.active = 1 ORDER BY p.is_featured DESC, p.is_new DESC, p.id DESC`);
  const list = amiraFirst(await withPrice(rows, await getRateMap()));
  return list.filter((p) => p.is_amira || p.is_featured).slice(0, limit);
}

export async function getNew(limit = 4) {
  const rows = await query<ProductRow>(`${BASE} WHERE p.active = 1 AND p.is_new = 1 ORDER BY p.created_at DESC, p.id DESC LIMIT ?`, [limit]);
  return withPrice(rows, await getRateMap());
}

/** Vignette verticale d'une vidéo : l'image .jpg livrée à côté du .mp4 dans /videos, sinon la photo du produit. */
export function videoCover(p: { video_url: string | null; image_url: string | null }) {
  return p.video_url?.startsWith("/videos/") ? p.video_url.replace(/\.mp4$/i, ".jpg") : p.image_url;
}

/** Pièces filmées en boutique (pour la section vidéo de l'accueil). */
export async function getWithVideo(limit = 4) {
  const rows = await query<ProductRow>(`${BASE} WHERE p.active = 1 AND p.video_url IS NOT NULL AND p.video_url <> '' ORDER BY p.is_featured DESC, p.id DESC LIMIT ?`, [limit]);
  return withPrice(rows, await getRateMap());
}

export async function getProduct(slug: string): Promise<Product | null> {
  const row = await queryOne<ProductRow>(`${BASE} WHERE p.slug = ? AND p.active = 1`, [slug]);
  if (!row) return null;
  return (await withPrice([row], await getRateMap()))[0];
}

export async function getRelated(p: Product, limit = 4) {
  const rows = await query<ProductRow>(
    `${BASE} WHERE p.active = 1 AND p.category_id = ? AND p.id <> ? ORDER BY p.is_featured DESC, ABS(p.weight_g - ?)`,
    [p.category_id, p.id, p.weight_g]
  );
  return amiraFirst(await withPrice(rows, await getRateMap())).slice(0, limit);
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  const rows = await query<ProductRow>(`${BASE} WHERE p.active = 1 AND p.id IN (?)`, [ids]);
  return withPrice(rows, await getRateMap());
}

export async function getStores(): Promise<Store[]> {
  const rows = await query<Store>("SELECT * FROM stores ORDER BY sort_order, id");
  const locale = await getLocale();
  const tr = contentFor(locale)?.s;
  return rows.map((s, i) => {
    const x = tr?.[i];
    if (!x) return s;
    return { ...s, name: locale === "ar" ? (s.name_ar ?? x[0]) : x[0], city: x[1], address: x[2], landmark: s.landmark ? x[3] : null, hours: s.hours ? x[4] : null };
  });
}

// ——— Commandes
export type Order = {
  id: number; reference: string; customer_name: string; phone: string; email: string | null;
  delivery_method: "delivery" | "pickup"; store_id: number | null; store_name?: string | null; city: string | null; address: string | null;
  payment_method: string; notes: string | null; subtotal: number; shipping: number; total: number; status: string; created_at: Date;
};
export type OrderItem = { id: number; product_id: number | null; name: string; sku: string; option_label: string | null; karat: number; weight_g: number; rate_per_gram: number; making_per_gram: number; unit_price: number; quantity: number; line_total: number };

export async function getOrderByRef(ref: string) {
  const order = await queryOne<Order>(
    "SELECT o.*, s.name AS store_name FROM orders o LEFT JOIN stores s ON s.id = o.store_id WHERE o.reference = ?",
    [ref]
  );
  if (!order) return null;
  const items = await query<OrderItem>("SELECT * FROM order_items WHERE order_id = ? ORDER BY id", [order.id]);
  return { order, items };
}
