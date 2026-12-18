const egp = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

export function money(v: number) {
  return `${egp.format(Math.round(v))} EGP`;
}

export function grams(v: number) {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(v)} g`;
}

export function dateTime(d: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
}

export const STATUS_LABELS: Record<string, string> = {
  pending: "En attente de confirmation",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "En livraison",
  ready: "Prête en boutique",
  delivered: "Livrée / Retirée",
  cancelled: "Annulée",
};

export const PAYMENT_LABELS: Record<string, string> = {
  cod: "Paiement à la livraison",
  store: "Paiement en boutique",
  instapay: "InstaPay",
  transfer: "Virement bancaire",
};

export const SITE = {
  name: "Amira Al Dahab",
  nameAr: "أميرة الدهب",
  tagline: "Maison de l'or égyptien — 18, 21 & 24 carats",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "201000000000",
  tiktok: "https://www.tiktok.com/@amira_aldahab",
};

export function whatsappLink(text: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}
