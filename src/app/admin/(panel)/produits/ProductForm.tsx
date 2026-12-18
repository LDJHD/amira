"use client";

import { useActionState, useState } from "react";
import JewelArt from "@/components/JewelArt";
import { artLabel } from "@/components/ProductImage";
import { money } from "@/lib/format";
import { parseOptionsText } from "@/lib/options";
import { priceOf, type Rates } from "@/lib/pricing";
import { saveProduct, type ProductFormState } from "../../actions";

export const ARTS = [
  "chain", "chain-heavy", "name", "pendant-hand", "pendant-coin", "pendant-butterfly", "pendant-heart", "necklace-bib",
  "bangle", "bangle-set", "bracelet", "bracelet-beads", "cuff", "ring", "ring-pair", "ring-stone", "ring-signet",
  "earrings-hoop", "earrings-drop", "earrings-stud", "set", "set-small", "bar", "coin",
];

export type ProductFormValues = {
  id?: number; name: string; name_ar: string; sku: string; slug: string; category_id: number; karat: number; weight_g: number;
  making_per_gram: number; fixed_price: number | null; description: string; size_info: string; options: string; art: string; image_url: string; video_url: string;
  stock: number; is_featured: boolean; is_new: boolean; active: boolean;
};

export default function ProductForm({ initial, categories, rates }: { initial: ProductFormValues; categories: { id: number; name: string }[]; rates: Rates }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const [v, setV] = useState(initial);
  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV((s) => ({ ...s, [k]: val }));
  const optionPrices = parseOptionsText(v.options).options.map((o) => ({
    ...o,
    price: priceOf({ karat: v.karat, weight_g: o.weight, making_per_gram: Number(v.making_per_gram) || 0, fixed_price: v.fixed_price }, rates).total,
  }));
  const price = priceOf({ karat: v.karat, weight_g: Number(v.weight_g) || 0, making_per_gram: Number(v.making_per_gram) || 0, fixed_price: v.fixed_price }, rates);

  return (
    <form action={action} className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <div className="space-y-6 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Nom *</label><input id="name" name="name" className="field" value={v.name} onChange={(e) => set("name", e.target.value)} required /></div>
          <div><label className="label" htmlFor="name_ar">Nom en arabe</label><input id="name_ar" name="name_ar" dir="rtl" className="field font-arabic" value={v.name_ar} onChange={(e) => set("name_ar", e.target.value)} /></div>
          <div><label className="label" htmlFor="sku">Référence *</label><input id="sku" name="sku" className="field uppercase" value={v.sku} onChange={(e) => set("sku", e.target.value)} required /></div>
          <div><label className="label" htmlFor="slug">Slug (URL)</label><input id="slug" name="slug" className="field" value={v.slug} placeholder="auto depuis le nom" onChange={(e) => set("slug", e.target.value)} /></div>
          <div>
            <label className="label" htmlFor="category_id">Catégorie</label>
            <select id="category_id" name="category_id" className="field" value={v.category_id} onChange={(e) => set("category_id", Number(e.target.value))}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="karat">Carat</label>
            <select id="karat" name="karat" className="field" value={v.karat} onChange={(e) => set("karat", Number(e.target.value))}>
              {[24, 21, 18].map((k) => <option key={k} value={k}>{k} carats</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="weight_g">Poids (g) *</label><input id="weight_g" name="weight_g" type="number" step="0.01" min="0.01" className="field" value={v.weight_g} onChange={(e) => set("weight_g", Number(e.target.value))} required /></div>
          <div><label className="label" htmlFor="making_per_gram">Façon (EGP / g)</label><input id="making_per_gram" name="making_per_gram" type="number" step="1" min="0" className="field" value={v.making_per_gram} onChange={(e) => set("making_per_gram", Number(e.target.value))} /></div>
          <div><label className="label" htmlFor="fixed_price">Prix forfaitaire (optionnel)</label><input id="fixed_price" name="fixed_price" type="number" step="1" min="0" className="field" value={v.fixed_price ?? ""} placeholder="Laisser vide = calcul au gramme" onChange={(e) => set("fixed_price", e.target.value ? Number(e.target.value) : null)} /></div>
          <div><label className="label" htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min="0" className="field" value={v.stock} onChange={(e) => set("stock", Number(e.target.value))} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="size_info">Dimensions / taille</label><input id="size_info" name="size_info" className="field" value={v.size_info} onChange={(e) => set("size_info", e.target.value)} /></div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="options">Mesures (optionnel) — une par ligne : « libellé = poids en g »</label>
            <textarea id="options" name="options" rows={4} className="field font-mono text-sm" value={v.options} placeholder={"40 cm = 4\n45 cm = 4,5\n50 cm = 5"} onChange={(e) => set("options", e.target.value)} />
            <p className="mt-1 text-xs text-muted">Chaque longueur / taille a son propre poids, donc son propre prix. Le « Poids » ci-dessus désigne la mesure proposée par défaut.</p>
            {optionPrices.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                {optionPrices.map((o) => <li key={o.label} className="border hairline px-2 py-1">{o.label} · {o.weight} g · <strong>{money(o.price)}</strong></li>)}
              </ul>
            )}
          </div>
          <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={4} className="field" value={v.description} onChange={(e) => set("description", e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="image_url">URL de la photo (optionnel)</label><input id="image_url" name="image_url" type="text" className="field" value={v.image_url} placeholder="/images/produits/… ou https://… (sinon une illustration est utilisée)" onChange={(e) => set("image_url", e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="video_url">URL de la vidéo (optionnel)</label><input id="video_url" name="video_url" type="text" className="field" value={v.video_url} placeholder="/videos/….mp4 — format MP4 H.264, 30 s max conseillé" onChange={(e) => set("video_url", e.target.value)} /></div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="art">Illustration (si pas de photo)</label>
            <select id="art" name="art" className="field" value={v.art} onChange={(e) => set("art", e.target.value)}>
              {ARTS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" checked={v.active} onChange={(e) => set("active", e.target.checked)} className="accent-[#b8872e]" /> En ligne</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_featured" checked={v.is_featured} onChange={(e) => set("is_featured", e.target.checked)} className="accent-[#b8872e]" /> Mis en avant (accueil)</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_new" checked={v.is_new} onChange={(e) => set("is_new", e.target.checked)} className="accent-[#b8872e]" /> Nouveauté</label>
        </div>
        {state.error && <p className="bg-danger/10 p-3 text-sm text-danger" role="alert">{state.error}</p>}
        <button className="btn btn-dark" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
      </div>

      <aside className="h-fit space-y-4 bg-white p-6 xl:sticky xl:top-10">
        <div className="aspect-square overflow-hidden bg-cream">
          {v.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.image_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <JewelArt art={v.art} uid="preview" label={artLabel(v.art, v.weight_g, v.karat)} className="h-full w-full" />
          )}
        </div>
        <div>
          <p className="text-xs tracking-wide text-muted uppercase">Prix de vente au cours actuel</p>
          <p className="font-serif text-4xl">{money(price.total)}</p>
          {!(v.fixed_price && v.fixed_price > 0) && (
            <p className="text-xs text-muted">Métal {money(price.metal)} + façon {money(price.making)}</p>
          )}
        </div>
      </aside>
    </form>
  );
}
