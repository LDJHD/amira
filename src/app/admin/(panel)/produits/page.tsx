import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { getRateMap, type ProductRow } from "@/lib/data";
import { grams, money } from "@/lib/format";
import { priceOf } from "@/lib/pricing";

export default async function ProductsAdmin({ searchParams }: PageProps<"/admin/produits">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = String(sp.q ?? "").trim();
  const [rows, rates] = await Promise.all([
    query<ProductRow>(
      `SELECT p.*, c.slug AS category_slug, c.name AS category_name FROM products p JOIN categories c ON c.id = p.category_id
       ${q ? "WHERE p.name LIKE ? OR p.sku LIKE ?" : ""} ORDER BY c.sort_order, p.id`,
      q ? [`%${q}%`, `%${q}%`] : []
    ),
    getRateMap(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl">Produits <span className="text-xl text-muted">({rows.length})</span></h1>
        <div className="flex gap-2">
          <form><input name="q" defaultValue={q} placeholder="Nom ou référence…" className="field !py-2" /></form>
          <Link href="/admin/produits/nouveau" className="btn btn-dark !py-2">+ Nouveau</Link>
        </div>
      </div>
      {sp.ok && <p className="bg-emerald/10 p-3 text-sm text-emerald">✓ Produit enregistré.</p>}
      {sp.deleted && <p className="bg-emerald/10 p-3 text-sm text-emerald">✓ Produit supprimé.</p>}
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b hairline text-left text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-3"></th><th className="p-3">Produit</th><th className="p-3">Catégorie</th><th className="p-3">Carat / poids</th><th className="p-3">Façon</th><th className="p-3">Prix actuel</th><th className="p-3">Stock</th><th className="p-3">Statut</th></tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-ivory">
                <td className="p-2"><div className="h-12 w-12 overflow-hidden bg-cream"><ProductImage {...p} id={`a${p.id}`} /></div></td>
                <td className="p-3"><Link href={`/admin/produits/${p.id}`} className="font-semibold hover:text-gold-deep">{p.name}</Link><p className="text-xs text-muted">{p.sku}</p></td>
                <td className="p-3">{p.category_name}</td>
                <td className="p-3">{p.karat}K · {grams(p.weight_g)}</td>
                <td className="p-3">{money(p.making_per_gram)}/g</td>
                <td className="p-3 font-semibold">{money(priceOf(p, rates).total)}</td>
                <td className={`p-3 ${p.stock <= 2 ? "font-semibold text-danger" : ""}`}>{p.stock}</td>
                <td className="p-3 text-xs">
                  {p.active ? <span className="bg-emerald/10 px-2 py-1 text-emerald">En ligne</span> : <span className="bg-sand px-2 py-1">Masqué</span>}
                  {p.is_featured ? <span className="ml-1 bg-gold/15 px-2 py-1 text-gold-deep">★</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
