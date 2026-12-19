import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { execute, queryOne } from "./db";
import { cleanLogin, verifyPassword } from "./password";

const COOKIE = "aa_admin";
const HOURS = 12;
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export type Admin = { id: number; login: string; name: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Vérifie le mot de passe d'un compte ; après 5 échecs, le compte est bloqué 15 minutes. */
export async function checkCredentials(login: string, password: string): Promise<number | null> {
  const user = await queryOne<{ id: number; password_hash: string }>("SELECT id, password_hash FROM admin_users WHERE login = ?", [cleanLogin(login)]);
  // L'essai est compté avant la vérification : des requêtes simultanées ne contournent pas la limite.
  const counted = user && (await execute(
    `UPDATE admin_users SET
       locked_until = IF(failed_attempts + 1 >= ${MAX_ATTEMPTS}, UTC_TIMESTAMP() + INTERVAL ${LOCK_MINUTES} MINUTE, NULL),
       failed_attempts = IF(failed_attempts + 1 >= ${MAX_ATTEMPTS}, 0, failed_attempts + 1)
     WHERE id = ? AND (locked_until IS NULL OR locked_until <= UTC_TIMESTAMP())`,
    [user.id]
  )).affectedRows === 1;
  const valid = await verifyPassword(password, user?.password_hash ?? null);
  if (!user || !counted || !valid) return null;
  await execute("UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = ?", [user.id]);
  return user.id;
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  await execute("DELETE FROM admin_sessions WHERE expires_at <= UTC_TIMESTAMP()");
  await execute(`INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ${HOURS} HOUR)`, [hashToken(token), userId]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  jar.delete(COOKIE);
  if (token) await execute("DELETE FROM admin_sessions WHERE token_hash = ?", [hashToken(token)]);
}

/** Déconnecte tous les appareils de ce compte. */
export async function destroyAllSessions(userId: number) {
  await execute("DELETE FROM admin_sessions WHERE user_id = ?", [userId]);
}

/** Compte connecté, lu une seule fois par requête. */
export const currentAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return queryOne<Admin>(
    "SELECT u.id, u.login, u.name FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()",
    [hashToken(token)]
  );
});

/** À appeler dans CHAQUE page de l'admin : un layout seul ne protège pas les pages qu'il contient. */
export async function requireAdmin(): Promise<Admin> {
  return (await currentAdmin()) ?? redirect("/admin/login");
}
