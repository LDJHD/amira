// Lecture des accès à la base, partagée par le site (src/lib/db.ts) et les scripts (scripts/*.ts).
import type { ConnectionOptions } from "mysql2/promise";

/**
 * Deux écritures possibles ; DATABASE_URL l'emporte si les deux sont présentes
 * (en local, .env.local garde ainsi la base locale même si .env décrit la production).
 *
 * DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE, DB_SSL=true
 *
 * DATABASE_URL  mysql://utilisateur:motdepasse@hote:port/base
 * DATABASE_SSL  « true » si l'hébergeur MySQL impose une connexion chiffrée
 *               (activé d'office si l'URL contient ssl-mode=REQUIRED, sslmode=require, sslaccept=strict…)
 * DATABASE_CA   certificat CA (contenu du fichier .pem) si l'hébergeur en fournit un, ex. Aiven
 */
export function dbConfig() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE, DB_SSL } = process.env;
    if (!DB_HOST || !DB_USER || !DB_DATABASE)
      throw new Error("Base non configurée : définir DB_HOST, DB_USER, DB_PASSWORD et DB_DATABASE (ou DATABASE_URL)");
    return {
      host: DB_HOST.trim(),
      port: Number(DB_PORT || 3306),
      user: DB_USER.trim(),
      password: DB_PASSWORD ?? "",
      database: DB_DATABASE.trim(),
      charset: "utf8mb4",
      ...(DB_SSL === "true" ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
    } satisfies ConnectionOptions;
  }
  const u = new URL(url);
  const mode = (u.searchParams.get("ssl-mode") ?? u.searchParams.get("sslmode") ?? u.searchParams.get("sslaccept") ?? "").toLowerCase();
  // sur Netlify, un certificat collé sur une seule ligne contient des « \n » littéraux
  const ca = process.env.DATABASE_CA?.replace(/\\n/g, "\n").trim();
  const ssl = process.env.DATABASE_SSL === "true" || Boolean(ca) || /^(required?|verify.*|strict)$/.test(mode);
  return {
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, "")) || "amira_aldahab",
    charset: "utf8mb4",
    ...(ssl ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true, ...(ca ? { ca } : {}) } } : {}),
  } satisfies ConnectionOptions;
}
