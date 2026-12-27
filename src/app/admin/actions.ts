"use server";

import { revalidatePath } from "next/cache";
import { parseOptionsText } from "@/lib/options";
import { redirect } from "next/navigation";
import { checkCredentials, createSession, currentAdmin, destroyAllSessions, destroySession, requireAdmin } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";
import { cleanLogin, hashPassword, loginError, passwordError } from "@/lib/password";

async function guard() {
  if (!(await currentAdmin())) throw new Error("Non autorisé");
}

type LoginState = { error?: string; login?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const id = String(form.get("login") ?? "").slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  let userId: number | null;
  try {
    userId = await checkCredentials(id, password);
  } catch (e) {
    console.error("Connexion admin :", e);
    const missing = (e as { code?: string }).code === "ER_NO_SUCH_TABLE";
    return { login: id, error: missing ? "Aucun compte n'a encore été créé pour ce site." : "Connexion impossible pour le moment. Réessayez." };
  }
  // même message dans tous les cas, pour ne pas révéler quels comptes existent ou sont bloqués
  if (!userId) return { login: id, error: "Identifiant ou mot de passe incorrect. Après 5 essais, l'accès est bloqué 15 minutes." };
  await createSession(userId);
  redirect("/admin");
}

type AccountState = { error?: string; login?: string; name?: string };

export async function updateAccount(_prev: AccountState, form: FormData): Promise<AccountState> {
  const admin = await requireAdmin();
  const s = (k: string) => String(form.get(k) ?? "");
  const name = s("name").trim().slice(0, 120);
  const newLogin = cleanLogin(s("login"));
  const newPassword = s("new_password");
  const fail = (error: string) => ({ error, login: newLogin, name });

  if (!name) return fail("Le nom est obligatoire.");
  const invalid = loginError(newLogin) ?? (newPassword ? passwordError(newPassword) : null);
  if (invalid) return fail(invalid);
  if (newPassword !== s("confirm_password")) return fail("Les deux nouveaux mots de passe sont différents.");
  if ((await checkCredentials(admin.login, s("password").slice(0, 200))) !== admin.id) return fail("Mot de passe actuel incorrect. Après 5 essais, le compte est bloqué 15 minutes.");
  if (await queryOne("SELECT id FROM admin_users WHERE login = ? AND id <> ?", [newLogin, admin.id])) return fail("Cet identifiant est déjà utilisé.");

  await execute("UPDATE admin_users SET name = ?, login = ? WHERE id = ?", [name, newLogin, admin.id]);
  if (newPassword) {
    await execute("UPDATE admin_users SET password_hash = ? WHERE id = ?", [await hashPassword(newPassword), admin.id]);
    await destroyAllSessions(admin.id);
    await createSession(admin.id);
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/compte?ok=1");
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
  const usd = Number(form.get("usd_egp"));
  if (usd > 0) {
    await execute("INSERT INTO settings (k, v) VALUES ('usd_egp', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [String(usd)]);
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
