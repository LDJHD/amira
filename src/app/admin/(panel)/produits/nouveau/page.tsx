import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getRateMap } from "@/lib/data";
import ProductForm from "../ProductForm";

export default async function NewProduct() {
  await requireAdmin();
  const [categories, rates] = await Promise.all([getCategories(), getRateMap()]);
  return (
    <div className="space-y-6">
      <Link href="/admin/produits" className="text-sm text-muted hover:text-ink">← Produits</Link>
      <h1 className="font-serif text-4xl">Nouveau produit</h1>
      <ProductForm
        categories={categories}
        rates={rates}
        initial={{ name: "", name_ar: "", sku: "", slug: "", category_id: categories[0]?.id ?? 1, karat: 21, weight_g: 5, making_per_gram: 180, fixed_price: null, description: "", size_info: "", options: "", art: "necklace-bib", image_url: "", video_url: "", stock: 1, is_featured: false, is_new: true, active: true }}
      />
    </div>
  );
}
