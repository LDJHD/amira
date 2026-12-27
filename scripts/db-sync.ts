/**
 * Met à jour une base existante SANS l'effacer (commandes, messages et prix modifiés dans l'admin sont conservés) :
 *   - ajoute les colonnes apparues depuis (video_url) et la table des réglages (taux du dollar) ;
 *   - insère les produits du catalogue de départ qui n'existent pas encore (repérés par leur SKU) ;
 *   - renseigne la vidéo des produits existants qui n'en ont pas.
 *   npm run db:sync
 */
import { config } from "dotenv";
import mysql from "mysql2/promise";
import { products } from "../db/seed-data";
import { PRODUCT_COLUMNS, productValues, slugify } from "./seed-sql";
import { dbConfig } from "../src/lib/db-config";

config({ path: ".env.local" });
config();

async function main() {
  const db = await mysql.createConnection(dbConfig());

  const [cols] = (await db.query("SHOW COLUMNS FROM products LIKE 'video_url'")) as unknown as [unknown[]];
  if (cols.length === 0) {
    await db.query("ALTER TABLE products ADD COLUMN video_url VARCHAR(500) NULL AFTER image_url");
    console.log("✔ Colonne video_url ajoutée");
  }

  await db.query(
    "CREATE TABLE IF NOT EXISTS settings (k VARCHAR(50) NOT NULL PRIMARY KEY, v VARCHAR(255) NOT NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
  );
  // taux par défaut s'il n'a jamais été réglé (un taux saisi dans l'admin est conservé)
  await db.query("INSERT IGNORE INTO settings (k, v) VALUES ('usd_egp', '53.88')");

  const [rows] = (await db.query("SELECT sku, slug, video_url FROM products")) as unknown as [{ sku: string; slug: string; video_url: string | null }[]];
  const bySku = new Map(rows.map((r) => [r.sku, r]));
  const slugs = new Set(rows.map((r) => r.slug));
  let added = 0, videos = 0;
  for (const p of products) {
    const row = bySku.get(p.sku);
    if (!row) {
      if (slugs.has(slugify(p.name))) { console.warn(`⚠ ${p.sku} ignoré : le lien /produit/${slugify(p.name)} est déjà pris`); continue; }
      await db.query(`INSERT INTO products (${PRODUCT_COLUMNS}) VALUES ${productValues(p)}`);
      added++;
    } else if (!row.video_url && p.video) {
      await db.query("UPDATE products SET video_url = ? WHERE sku = ?", [p.video, p.sku]);
      videos++;
    }
  }
  const [[{ n }]] = (await db.query("SELECT COUNT(*) AS n FROM products")) as unknown as [[{ n: number }]];
  console.log(`✔ ${added} produit(s) ajouté(s), ${videos} vidéo(s) renseignée(s) — ${n} produits au total.`);
  await db.end();
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
