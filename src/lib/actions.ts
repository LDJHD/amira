"use server";

import { randomBytes } from "node:crypto";
import { getConnection, execute } from "./db";
import { getProductsByIds, getRateMap, optionOf } from "./data";
import { shippingFor } from "./pricing";
import { getI18n } from "@/i18n/server";

export type CartLine = { id: number; qty: number; option?: string | null };

export type QuoteLine = {
  key: string; id: number; option: string | null; slug: string; name: string; name_fr: string; sku: string; karat: number; weight_g: number;
  art: string; image_url: string | null; making_per_gram: number; price: number; qty: number; stock: number; available: boolean;
};

export async function quoteCart(lines: CartLine[]) {
  const ids = [...new Set(lines.map((l) => Number(l.id)).filter(Number.isFinite))].slice(0, 50);
  const products = await getProductsByIds(ids);
  const map = new Map(products.map((p) => [p.id, p]));
  const items: QuoteLine[] = [];
  for (const l of lines.slice(0, 50)) {
    const p = map.get(Number(l.id));
    if (!p) continue;
    const qty = Math.max(1, Math.min(10, Math.floor(Number(l.qty) || 1)));
    // la mesure demandée doit exister : sinon on retombe sur la mesure par défaut
    const opt = optionOf(p, typeof l.option === "string" ? l.option : null);
    const option = opt?.label ?? null;
    const key = `${p.id}|${option ?? ""}`;
    const prev = items.find((i) => i.key === key);
    if (prev) { prev.qty = Math.min(10, prev.qty + qty); continue; }
    items.push({
      key, id: p.id, option, slug: p.slug, name: p.name, name_fr: p.base_name, sku: p.sku, karat: p.karat, weight_g: opt?.weight ?? p.weight_g,
      art: p.art, image_url: p.image_url, making_per_gram: p.making_per_gram, price: opt?.price ?? p.price, qty, stock: p.stock, available: true,
    });
  }
  // le stock est commun à toutes les mesures d'un même produit
  const perProduct = new Map<number, number>();
  for (const i of items) perProduct.set(i.id, (perProduct.get(i.id) ?? 0) + i.qty);
  for (const i of items) i.available = i.stock >= (perProduct.get(i.id) ?? 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const rates = await getRateMap();
  return { items, subtotal, rates };
}

export type OrderState = { ok: boolean; error?: string; reference?: string; fieldErrors?: Record<string, string> };

class StockError extends Error {}

function newReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(7);
  return "AA-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

const phoneRe = /^\+?[0-9\s-]{8,18}$/;

export async function placeOrder(_prev: OrderState, form: FormData): Promise<OrderState> {
  const s = (k: string) => String(form.get(k) ?? "").trim();
  const name = s("name");
  const phone = s("phone");
  const email = s("email");
  const delivery = s("delivery") === "pickup" ? "pickup" : "delivery";
  const storeId = delivery === "pickup" ? Number(s("store_id")) || null : null;
  const city = s("city");
  const address = s("address");
  const payment = ["cod", "store", "instapay", "transfer"].includes(s("payment")) ? s("payment") : "cod";
  const notes = s("notes").slice(0, 1000);

  let lines: CartLine[] = [];
  try { lines = JSON.parse(s("cart")); } catch { /* ignore */ }

  const { d, fmt } = await getI18n();
  const E = d.errors;
  const fieldErrors: Record<string, string> = {};
  if (name.length < 3) fieldErrors.name = E.name;
  if (!phoneRe.test(phone)) fieldErrors.phone = E.phone;
  if (email && !/^\S+@\S+\.\S+$/.test(email)) fieldErrors.email = E.email;
  if (delivery === "delivery" && city.length < 2) fieldErrors.city = E.city;
  if (delivery === "delivery" && address.length < 6) fieldErrors.address = E.address;
  if (delivery === "pickup" && !storeId) fieldErrors.store_id = E.store;
  if (delivery === "delivery" && payment === "store") fieldErrors.payment = E.payStore;
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors, error: E.fix };

  const { items, subtotal, rates } = await quoteCart(lines);
  if (!items.length) return { ok: false, error: E.empty };
  const missing = items.find((i) => !i.available);
  if (missing) return { ok: false, error: fmt(E.stock, { name: missing.name }) };

  const shipping = shippingFor(subtotal, delivery);
  const total = subtotal + shipping;
  const reference = newReference();

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute(
      `INSERT INTO orders (reference, customer_name, phone, email, delivery_method, store_id, city, address, payment_method, notes, subtotal, shipping, total, rates_snapshot)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [reference, name, phone, email || null, delivery, storeId, city || null, address || null, payment, notes || null, subtotal, shipping, total, JSON.stringify(rates)]
    );
    const orderId = (res as { insertId: number }).insertId;
    for (const i of items) {
      const [upd] = await conn.execute("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?", [i.qty, i.id, i.qty]);
      if ((upd as { affectedRows: number }).affectedRows !== 1) throw new StockError(fmt(E.stock, { name: i.name }));
      await conn.execute(
        `INSERT INTO order_items (order_id, product_id, name, sku, option_label, karat, weight_g, rate_per_gram, making_per_gram, unit_price, quantity, line_total)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
        [orderId, i.id, i.name_fr, i.sku, i.option, i.karat, i.weight_g, rates[i.karat] ?? 0, i.making_per_gram, i.price, i.qty, i.price * i.qty]
      );
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    if (e instanceof StockError) return { ok: false, error: e.message };
    // le détail d'une erreur SQL (serveur, utilisateur…) reste dans les journaux
    console.error("Commande non enregistrée :", e);
    return { ok: false, error: E.save };
  } finally {
    conn.release();
  }
  return { ok: true, reference };
}

export type ContactState = { ok: boolean; error?: string };

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const name = String(form.get("name") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const subject = String(form.get("subject") ?? "info").slice(0, 80);
  const message = String(form.get("message") ?? "").trim();
  if (name.length < 2 || !phoneRe.test(phone) || message.length < 5)
    return { ok: false, error: (await getI18n()).d.errors.contact };
  await execute("INSERT INTO contact_messages (name, phone, subject, message) VALUES (?,?,?,?)", [name, phone, subject, message.slice(0, 3000)]);
  return { ok: true };
}
