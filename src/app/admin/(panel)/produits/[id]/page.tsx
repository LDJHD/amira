import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { getCategories, getRateMap, parseOptions, type ProductRow } from "@/lib/data";
import { optionsToText } from "@/lib/options";
import { deleteProduct } from "../../../actions";
import ProductForm from "../ProductForm";

export default async function EditProduct({ params }: PageProps<"/admin/produits/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [p, categories, rates] = await Promise.all([
    queryOne<ProductRow>("SELECT * FROM products WHERE id = ?", [Number(id)]),
    getCategories(),
    getRateMap(),
  ]);
  if (!p) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/produits" className="text-sm text-muted hover:text-ink">← Produits</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl">{p.name}</h1>
        <div className="flex gap-2">
          {p.active ? <Link href={`/produit/${p.slug}`} target="_blank" className="btn btn-outline !py-2">Voir ↗</Link> : null}
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={p.id} />
            <button className="btn !py-2 border border-danger text-danger hover:bg-danger hover:text-white">Supprimer</button>
          </form>
        </div>
      </div>
      <ProductForm
        categories={categories}
        rates={rates}
        initial={{
          id: p.id, name: p.name, name_ar: p.name_ar ?? "", sku: p.sku, slug: p.slug, category_id: p.category_id, karat: p.karat,
          weight_g: Number(p.weight_g), making_per_gram: Number(p.making_per_gram), fixed_price: p.fixed_price ? Number(p.fixed_price) : null,
          description: p.description ?? "", size_info: p.size_info ?? "", options: optionsToText(parseOptions(p.options)), art: p.art, image_url: p.image_url ?? "", video_url: p.video_url ?? "", stock: p.stock,
          is_featured: !!p.is_featured, is_new: !!p.is_new, active: !!p.active,
        }}
      />
    </div>
  );
}
