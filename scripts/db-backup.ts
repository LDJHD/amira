/**
 * Exporte la base actuelle (structure + toutes les données) dans un seul fichier SQL,
 * importable dans MySQL 8 ou MariaDB (phpMyAdmin, HeidiSQL, ligne de commande).
 *   npm run db:backup   → base-de-donnees/amira_aldahab.sql
 */
import { config } from "dotenv";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import { dbConfig } from "../src/lib/db-config";

config({ path: ".env.local" });
config();

const root = path.resolve(__dirname, "..");
// parents avant enfants (clés étrangères)
const TABLES = ["gold_rates", "categories", "stores", "products", "contact_messages", "orders", "order_items"];

async function main() {
  const db = await mysql.createConnection({ ...dbConfig(), dateStrings: true, supportBigNumbers: true, bigNumberStrings: true });
  await db.query("SET time_zone = '+00:00'");
  await db.query("START TRANSACTION WITH CONSISTENT SNAPSHOT");
  const out = [
    "-- Amira Al Dahab — export complet",
    "-- À importer dans une base VIDE, sélectionnée au préalable (le fichier ne crée pas la base).",
    "-- ATTENTION : l'import supprime et recrée les tables du site, commandes comprises.",
    "",
    readFileSync(path.join(root, "db", "schema.sql"), "utf8").replace(/\r\n/g, "\n").trim(),
    "",
    "SET time_zone = '+00:00';",
  ];
  for (const t of TABLES) {
    const [rows] = (await db.query("SELECT * FROM ??", [t])) as unknown as [Record<string, unknown>[]];
    console.log(`  ${t} : ${rows.length} ligne(s)`);
    if (!rows.length) continue;
    const cols = Object.keys(rows[0]);
    // colonnes JSON : texte sous MariaDB, déjà décodées sous MySQL
    const values = rows.map((r) => "(" + cols.map((c) => {
      const v = r[c];
      return mysql.escape(v !== null && typeof v === "object" ? JSON.stringify(v) : (v as string | number | null));
    }).join(", ") + ")");
    out.push("", mysql.format("INSERT INTO ?? (??) VALUES", [t, cols]) + "\n" + values.join(",\n") + ";");
  }
  await db.end();
  const dir = path.join(root, "base-de-donnees");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "amira_aldahab.sql");
  writeFileSync(file, out.join("\n") + "\n");
  console.log("✔ Export :", file);
}

main().catch((e) => {
  console.error("✖", e.message);
  process.exit(1);
});
