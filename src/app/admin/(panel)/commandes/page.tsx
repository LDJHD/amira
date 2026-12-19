import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { dateTime, money, PAYMENT_LABELS, STATUS_LABELS } from "@/lib/format";

type Row = { id: number; reference: string; customer_name: string; phone: string; delivery_method: string; payment_method: string; total: number; status: string; created_at: Date; items: number };

export default async function OrdersAdmin({ searchParams }: PageProps<"/admin/commandes">) {
  await requireAdmin();
  const sp = await searchParams;
  const statut = String(sp.statut ?? "");
  const q = String(sp.q ?? "").trim();
  const where: string[] = [];
  const params: unknown[] = [];
  if (statut && STATUS_LABELS[statut]) { where.push("o.status = ?"); params.push(statut); }
  if (q) { where.push("(o.reference LIKE ? OR o.customer_name LIKE ? OR o.phone LIKE ?)"); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const rows = await query<Row>(
    `SELECT o.*, (SELECT SUM(quantity) FROM order_items i WHERE i.order_id = o.id) AS items
     FROM orders o ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY o.created_at DESC LIMIT 200`,
    params
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-4xl">Commandes</h1>
        <form className="flex gap-2">
          {statut && <input type="hidden" name="statut" value={statut} />}
          <input name="q" defaultValue={q} placeholder="Réf., nom, téléphone…" className="field !py-2" />
        </form>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/admin/commandes" className={`border px-3 py-1.5 ${!statut ? "border-ink bg-ink text-ivory" : "hairline bg-white"}`}>Toutes</Link>
        {Object.entries(STATUS_LABELS).map(([k, l]) => (
          <Link key={k} href={`/admin/commandes?statut=${k}`} className={`border px-3 py-1.5 ${statut === k ? "border-ink bg-ink text-ivory" : "hairline bg-white"}`}>{l}</Link>
        ))}
      </div>
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="border-b hairline text-left text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-3">Réf.</th><th className="p-3">Date</th><th className="p-3">Client</th><th className="p-3">Mode</th><th className="p-3">Paiement</th><th className="p-3">Articles</th><th className="p-3">Total</th><th className="p-3">Statut</th></tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-ivory">
                <td className="p-3"><Link href={`/admin/commandes/${o.id}`} className="font-semibold hover:text-gold-deep">{o.reference}</Link></td>
                <td className="p-3 text-muted">{dateTime(o.created_at)}</td>
                <td className="p-3">{o.customer_name}<p className="text-xs text-muted">{o.phone}</p></td>
                <td className="p-3">{o.delivery_method === "pickup" ? "Retrait" : "Livraison"}</td>
                <td className="p-3">{PAYMENT_LABELS[o.payment_method]}</td>
                <td className="p-3">{o.items}</td>
                <td className="p-3 font-semibold">{money(o.total)}</td>
                <td className="p-3"><span className={`px-2 py-1 text-xs ${o.status === "pending" ? "bg-gold/15 text-gold-deep" : o.status === "cancelled" ? "bg-danger/10 text-danger" : "bg-emerald/10 text-emerald"}`}>{STATUS_LABELS[o.status]}</span></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="p-8 text-center text-muted">Aucune commande.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
