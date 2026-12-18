// Logique de prix d'un bijoutier égyptien :
//   prix = poids (g) × (cours du jour du carat + façon « مصنعية » au gramme)
// Arrondi aux 5 EGP supérieurs pour des étiquettes propres.

export type Rates = Record<number, number>; // karat -> prix de vente / g

export type PriceInput = {
  karat: number;
  weight_g: number;
  making_per_gram: number;
  fixed_price?: number | null;
};

export type PriceBreakdown = {
  rate: number;
  metal: number;
  making: number;
  total: number;
};

export function roundPrice(v: number) {
  return Math.ceil(v / 5) * 5;
}

export function priceOf(p: PriceInput, rates: Rates): PriceBreakdown {
  const rate = rates[p.karat] ?? 0;
  if (p.fixed_price != null && p.fixed_price > 0) {
    return { rate, metal: p.fixed_price, making: 0, total: roundPrice(p.fixed_price) };
  }
  const metal = p.weight_g * rate;
  const making = p.weight_g * p.making_per_gram;
  return { rate, metal, making, total: roundPrice(metal + making) };
}

// Livraison assurée : offerte dès FREE_SHIPPING_FROM, sinon forfait.
export const SHIPPING_FLAT = 150;
export const FREE_SHIPPING_FROM = 20000;

export function shippingFor(subtotal: number, method: "delivery" | "pickup") {
  if (method === "pickup") return 0;
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
}
