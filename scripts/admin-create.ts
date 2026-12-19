/**
 * Crée un compte de l'espace d'administration, ou change son mot de passe s'il existe déjà (mot de passe oublié).
 * Le mot de passe est tapé sans s'afficher et seule son empreinte est enregistrée dans la base.
 *   npm run admin:local     → base de ce PC (.env.local)
 *   npm run admin:en-ligne  → base du site en ligne (.env)
 */
import { config } from "dotenv";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { dbConfig } from "../src/lib/db-config";
import { cleanLogin, hashPassword, loginError, passwordError } from "../src/lib/password";

if (process.argv.includes("--en-ligne")) {
  for (const k of ["DATABASE_URL", "DATABASE_SSL", "DATABASE_CA"]) delete process.env[k];
} else {
  config({ path: ".env.local", quiet: true });
}
config({ quiet: true });

let hidden = false;
const output = new Writable({ write(chunk, _enc, done) { if (!hidden) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
rl.on("SIGINT", () => { console.log("\nAnnulé."); process.exit(1); });
const lines = rl[Symbol.asyncIterator]();

async function ask(question: string, secret = false) {
  rl.setPrompt(question);
  rl.prompt();
  hidden = secret;
  const { value, done } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  if (done) throw new Error("Saisie interrompue.");
  return String(value);
}

async function main() {
  const cfg = dbConfig();
  const db = await mysql.createConnection({ ...cfg, multipleStatements: true });
  console.log(`Base : ${cfg.database} sur ${cfg.host}\n`);

  const login = cleanLogin(await ask("Identifiant (ou e-mail) : "));
  const badLogin = loginError(login);
  if (badLogin) throw new Error(badLogin);
  const name = (await ask("Nom affiché : ")).trim().slice(0, 120) || login;
  const password = await ask("Mot de passe (10 caractères min., rien ne s'affiche) : ", true);
  const badPassword = passwordError(password);
  if (badPassword) throw new Error(badPassword);
  if ((await ask("Répétez le mot de passe : ", true)) !== password) throw new Error("Les deux mots de passe sont différents.");

  await db.query(readFileSync(path.resolve(__dirname, "..", "db", "admin.sql"), "utf8"));
  const [rows] = await db.query<RowDataPacket[]>("SELECT id FROM admin_users WHERE login = ?", [login]);
  const hash = await hashPassword(password);
  if (rows[0]) {
    await db.query("UPDATE admin_users SET name = ?, password_hash = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?", [name, hash, rows[0].id]);
    await db.query("DELETE FROM admin_sessions WHERE user_id = ?", [rows[0].id]);
    console.log(`\n✔ Mot de passe de « ${login} » changé.`);
  } else {
    await db.query("INSERT INTO admin_users (login, name, password_hash) VALUES (?, ?, ?)", [login, name, hash]);
    console.log(`\n✔ Compte « ${login} » créé. Connexion sur /admin`);
  }
  await db.end();
  rl.close();
}

main().catch((e) => {
  console.error("\n✖", e.message);
  process.exit(1);
});
