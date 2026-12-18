/**
 * Traduction du catalogue, par langue.
 *  c : catégories  — slug → [nom, accroche]
 *  p : produits    — SKU  → [nom, description, dimensions?]
 *  s : boutiques   — ordre d'affichage (0, 1…) → [nom, ville, adresse, repère, horaires]
 * Un produit créé dans l'admin sans traduction s'affiche en français.
 */
export type Content = {
  c: Record<string, [string, string]>;
  p: Record<string, [string, string, string?]>;
  s: [string, string, string, string, string][];
};
