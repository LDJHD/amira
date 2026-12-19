// Mots de passe des comptes admin, partagé par le site et scripts/admin-create.ts.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 15;

function derive(password: string, salt: Buffer, n: number): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 64, { N: n, r: 8, p: 1, maxmem: 256 * n * 8 }, (e, key) => (e ? reject(e) : resolve(key)))
  );
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${N}$${salt.toString("base64")}$${(await derive(password, salt, N)).toString("base64")}`;
}

/** Sans empreinte (compte inconnu), fait le même calcul pour que la durée ne révèle pas quels comptes existent. */
export async function verifyPassword(password: string, stored: string | null) {
  const [, n, salt, hash] = (stored ?? "").split("$");
  const key = await derive(password, Buffer.from(salt ?? "inconnu", "base64"), Number(n) || N);
  const expected = Buffer.from(hash ?? "", "base64");
  return key.length === expected.length && timingSafeEqual(key, expected);
}

export const cleanLogin = (s: string) => s.trim().toLowerCase();

export function loginError(login: string) {
  return /^[a-z0-9._@+-]{3,120}$/.test(login) ? null : "Identifiant : 3 caractères minimum, sans espace ni accent (une adresse e-mail convient).";
}

export function passwordError(password: string) {
  if (password.length < 10) return "Le mot de passe doit contenir au moins 10 caractères.";
  if (password.length > 200) return "Le mot de passe est trop long.";
  return null;
}
