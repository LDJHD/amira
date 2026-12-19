import Link from "next/link";
import { notFound } from "next/navigation";
import OrderSummary from "@/components/OrderSummary";
import { requireAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { getOrderByRef } from "@/lib/data";
import { STATUS_LABELS } from "@/lib/format";
import { updateOrderStatus } from "../../../actions";

export default async function OrderAdmin({ params }: PageProps<"/admin/commandes/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const row = await queryOne<{ reference: string }>("SELECT reference FROM orders WHERE id = ?", [Number(id)]);
  if (!row) notFound();
  const data = await getOrderByRef(row.reference);
  if (!data) notFound();
  const { order, items } = data;
  const wa = order.phone.replace(/\D/g, "").replace(/^0/, "20");

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/commandes" className="text-sm text-muted hover:text-ink">← Commandes</Link>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        <OrderSummary order={order} items={items} locale="fr" />
        <aside className="h-fit space-y-5 bg-white p-6">
          <div>
            <p className="label">Client</p>
            <p className="font-semibold">{order.customer_name}</p>
            <p className="text-sm"><a href={`tel:${order.phone}`} className="hover:text-gold-deep">{order.phone}</a></p>
            {order.email && <p className="text-sm text-muted">{order.email}</p>}
            <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Bonjour ${order.customer_name}, ici Amira Al Dahab concernant votre commande ${order.reference}.`)}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-[#1f8f4e]">Écrire sur WhatsApp →</a>
          </div>
          {order.notes && <div><p className="label">Précisions</p><p className="text-sm whitespace-pre-line">{order.notes}</p></div>}
          <form action={updateOrderStatus} className="space-y-3 border-t hairline pt-5">
            <input type="hidden" name="id" value={order.id} />
            <label className="label" htmlFor="status">Changer le statut</label>
            <select id="status" name="status" defaultValue={order.status} className="field">
              {Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <button className="btn btn-dark w-full">Mettre à jour</button>
            <p className="text-xs text-muted">L&apos;annulation remet automatiquement les articles en stock.</p>
          </form>
        </aside>
      </div>
    </div>
  );
}
