import "server-only";
import { cache } from "react";
import { query } from "./db";

/**
 * Taux de change affiché sur le site : nombre de livres égyptiennes pour 1 dollar.
 * Les prix sont toujours calculés et enregistrés en EGP (cours de l'or, façon, commandes) puis affichés en dollars.
 * Le taux se règle dans l'admin (page « Cours de l'or ») ; à défaut, USD_EGP_RATE ou la valeur ci-dessous.
 */
export const DEFAULT_USD_EGP = Number(process.env.USD_EGP_RATE) || 53.88; // taux du 24/12/2026

export const getUsdRate = cache(async (): Promise<number> => {
  try {
    const rows = await query<{ v: string }>("SELECT v FROM settings WHERE k = 'usd_egp'");
    const n = Number(rows[0]?.v);
    return n > 0 ? n : DEFAULT_USD_EGP;
  } catch {
    return DEFAULT_USD_EGP; // table absente (lancer npm run db:sync) ou base injoignable
  }
});
