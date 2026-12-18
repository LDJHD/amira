"use server";

import { revalidatePath } from "next/cache";
import { parseOptionsText } from "@/lib/options";
import { redirect } from "next/navigation";
import { checkPassword, createSession, destroySession, isAdmin } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";

async function guard() {
  if (!(await isAdmin())) throw new Error("Non autorisé");
}

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const pwd = String(form.get("password") ?? "");
  if (!checkPassword(pwd)) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Mot de passe incorrect." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function updateRates(form: FormData) {
  await guard();
  for (const k of [24, 21, 18]) {
    const sell = Number(form.get(`sell_${k}`));
    const buy = Number(form.get(`buy_${k}`));
    if (sell > 0 && buy > 0) {
      await execute(
        "INSERT INTO gold_rates (karat, sell_per_gram, buy_per_gram) VALUES (?,?,?) ON DUPLICATE KEY UPDATE sell_per_gram = VALUES(sell_per_gram), buy_per_gram = VALUES(buy_per_gram), updated_at = CURRENT_TIMESTAMP",
        [k, sell, buy]
      );
    }
  }
  revalidatePath("/", "layout");
  redirect("/admin/cours?ok=1");
}

function slugify(s: string) {
  return s.replace(/œ/gi, "oe").replace(/æ/gi, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export type ProductFormState = { error?: string };

export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await guard();
  const id = Number(form.get("id")) || null;
  const s = (k: string) => String(form.get(k) ?? "").trim();
  const n = (k: string) => Number(s(k).replace(",", "."));
  const name = s("name");
  const sku = s("sku").toUpperCase();
  const slug = slugify(s("slug") || name);
  const karat = n("karat");
  const weight = n("weight_g");
  if (!name || !sku || !slug) return { error: "Nom, référence et slug sont obligatoires." };
  if (![18, 21, 24].includes(karat)) return { error: "Carat invalide." };
  if (!(weight > 0)) return { error: "Le poids doit être supérieur à 0." };

  const { options, errors: optErrors } = parseOptionsText(s("options"));
  if (optErrors.length) return { error: "Mesures : " + optErrors[0] };
  const image = s("image_url");
  if (image && !/^(https:\/\/|\/)[^\s]+$/.test(image)) return { error: "La photo doit être une adresse https://… ou un chemin /images/…" };

  const video = s("video_url");
  if (video && !/^(https:\/\/|\/)[^\s]+\.(mp4|webm)(\?[^\s]*)?$/i.test(video)) return { error: "La vidéo doit être un fichier .mp4 ou .webm : https://… ou /videos/…" };

  const fixed = s("fixed_price") ? n("fixed_price") : null;
  const values = [
    slug, sku, name, s("name_ar") || null, n("category_id"), karat, weight, n("making_per_gram") || 0,
    fixed && fixed > 0 ? fixed : null, s("description") || null, s("size_info") || null, options.length ? JSON.stringify(options) : null, s("art") || "necklace",
    image || null, video || null, Math.max(0, Math.floor(n("stock") || 0)),
    form.get("is_featured") ? 1 : 0, form.get("is_new") ? 1 : 0, form.get("active") ? 1 : 0,
  ];
  const dup = await queryOne<{ id: number }>("SELECT id FROM products WHERE (slug = ? OR sku = ?) AND id <> ?", [slug, sku, id ?? 0]);
  if (dup) return { error: "Ce slug ou cette référence existe déjà." };

  if (id) {
    await execute(
      `UPDATE products SET slug=?, sku=?, name=?, name_ar=?, category_id=?, karat=?, weight_g=?, making_per_gram=?, fixed_price=?, description=?, size_info=?, options=?, art=?, image_url=?, video_url=?, stock=?, is_featured=?, is_new=?, active=? WHERE id=?`,
      [...values, id]
    );
  } else {
    await execute(
      `INSERT INTO products (slug, sku, name, name_ar, category_id, karat, weight_g, making_per_gram, fixed_price, description, size_info, options, art, image_url, video_url, stock, is_featured, is_new, active)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      values
    );
  }
  revalidatePath("/", "layout");
  redirect("/admin/produits?ok=1");
}

export async function deleteProduct(form: FormData) {
  await guard();
  await execute("DELETE FROM products WHERE id = ?", [Number(form.get("id"))]);
  revalidatePath("/", "layout");
  redirect("/admin/produits?deleted=1");
}

const STATUSES = ["pending", "confirmed", "preparing", "shipped", "ready", "delivered", "cancelled"];

export async function updateOrderStatus(form: FormData) {
  await guard();
  const id = Number(form.get("id"));
  const status = String(form.get("status"));
  if (!STATUSES.includes(status)) return;
  const current = await queryOne<{ status: string }>("SELECT status FROM orders WHERE id = ?", [id]);
  if (!current) return;
  // remise en stock si la commande est annulée
  if (status === "cancelled" && current.status !== "cancelled") {
    await execute("UPDATE products p JOIN order_items i ON i.product_id = p.id SET p.stock = p.stock + i.quantity WHERE i.order_id = ?", [id]);
  }
  await execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin/commandes");
}

export async function toggleMessage(form: FormData) {
  await guard();
  await execute("UPDATE contact_messages SET handled = 1 - handled WHERE id = ?", [Number(form.get("id"))]);
  revalidatePath("/admin/messages");
}
