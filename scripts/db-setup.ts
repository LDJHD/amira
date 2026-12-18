/**
 * Crée la base, les tables et insère les données de départ.
 *   npm run db:setup        → exécute sur la base définie par DATABASE_URL (.env.local)
 *   npm run db:export       → écrit db/amira_aldahab.sql (import phpMyAdmin / HeidiSQL)
 */
import { config } from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import { categories, goldRates, products, stores } from "../db/seed-data";
import { PRODUCT_COLUMNS, productValues, q } from "./seed-sql";
import { dbConfig } from "../src/lib/db-config";

config({ path: ".env.local" });
config();

const root = path.resolve(__dirname, "..");

function buildSeedSql(): string {
  const lines: string[] = [];
  lines.push(
    "INSERT INTO gold_rates (karat, sell_per_gram, buy_per_gram) VALUES " +
      goldRates.map((r) => `(${r.karat}, ${r.sell}, ${r.buy})`).join(", ") + ";"
  );
  lines.push(
    "INSERT INTO categories (slug, name, name_ar, tagline, art, image_url, sort_order) VALUES\n" +
      categories
        .map((c, i) => `(${q(c.slug)}, ${q(c.name)}, ${q(c.name_ar)}, ${q(c.tagline)}, ${q(c.art)}, ${q(c.image ?? null)}, ${i + 1})`)
        .join(",\n") + ";"
  );
  lines.push(
    `INSERT INTO products (${PRODUCT_COLUMNS}) VALUES\n` +
      products.map(productValues).join(",\n") + ";"
  );
  lines.push(
    "INSERT INTO stores (name, name_ar, city, address, landmark, hours, phone, map_url, sort_order) VALUES\n" +
      stores
        .map(
          (s, i) =>
            `(${q(s.name)}, ${q(s.name_ar)}, ${q(s.city)}, ${q(s.address)}, ${q(s.landmark)}, ${q(s.hours)}, ${q(s.phone)}, ${q(s.map_url)}, ${i + 1})`
        )
        .join(",\n") + ";"
  );
  return lines.join("\n\n") + "\n";
}

async function main() {
  const schema = readFileSync(path.join(root, "db", "schema.sql"), "utf8");
  const seed = buildSeedSql();

  if (process.argv.includes("--sql-only")) {
    const out = path.join(root, "db", "amira_aldahab.sql");
    writeFileSync(
      out,
      "CREATE DATABASE IF NOT EXISTS amira_aldahab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nUSE amira_aldahab;\n\n" +
        schema + "\n-- Données de départ\n" + seed
    );
    console.log("✔ Fichier SQL généré :", out);
    return;
  }

  const { database: dbName, ...server } = dbConfig();
  // ce script efface les tables : jamais sur une base distante sans confirmation explicite
  if (!["127.0.0.1", "localhost", "::1"].includes(server.host) && !process.argv.includes("--force"))
    throw new Error(`${server.host} est une base distante et db:setup efface toutes ses tables. Pour confirmer : npm run db:setup -- --force`);
  const conn = await mysql.createConnection({ ...server, multipleStatements: true });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.query(`USE \`${dbName}\``);
  await conn.query(schema);
  await conn.query(seed);
  const [[count]] = (await conn.query("SELECT COUNT(*) AS n FROM products")) as unknown as [[{ n: number }]];
  console.log(`✔ Base « ${dbName} » prête — ${count.n} produits insérés.`);
  await conn.end();
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
