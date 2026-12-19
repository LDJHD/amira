import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";
import { getRates } from "@/lib/data";
import { dateTime, money, STATUS_LABELS } from "@/lib/format";

type Kpi = { orders_today: number; revenue_month: number; pending: number; low_stock: number; messages: number };

export default async function Dashboard() {
  await requireAdmin();
  const [kpi, recent, rates, low, freshness] = await Promise.all([
    queryOne<Kpi>(`SELECT
      (SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURDATE()) AS orders_today,
      (SELECT COALESCE(SUM(total),0) FROM orders WHERE status <> 'cancelled' AND created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')) AS revenue_month,
      (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending,
      (SELECT COUNT(*) FROM products WHERE active = 1 AND stock <= 2) AS low_stock,
      (SELECT COUNT(*) FROM contact_messages WHERE handled = 0) AS messages`),
    query<{ id: number; reference: string; customer_name: string; total: number; status: string; created_at: Date }>(
      "SELECT id, reference, customer_name, total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 8"
    ),
    getRates(),
    query<{ id: number; name: string; sku: string; stock: number }>("SELECT id, name, sku, stock FROM products WHERE active = 1 AND stock <= 2 ORDER BY stock, name LIMIT 8"),
    queryOne<{ stale: number }>("SELECT MIN(updated_at) < NOW() - INTERVAL 1 DAY AS stale FROM gold_rates"),
  ]);
  const stale = !!freshness?.stale;

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-4xl">Tableau de bord</h1>
      {stale && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-gold bg-gold/10 p-4 text-sm">
          <span>⚠ Le cours de l&apos;or n&apos;a pas été mis à jour depuis plus de 24 h. Les prix affichés en dépendent.</span>
          <Link href="/admin/cours" className="btn btn-gold !py-2">Mettre à jour</Link>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { l: "Commandes aujourd'hui", v: String(kpi?.orders_today ?? 0) },
          { l: "CA du mois", v: money(kpi?.revenue_month ?? 0) },
          { l: "À confirmer", v: String(kpi?.pending ?? 0), href: "/admin/commandes?statut=pending" },
          { l: "Stock faible", v: String(kpi?.low_stock ?? 0), href: "/admin/produits" },
          { l: "Messages non traités", v: String(kpi?.messages ?? 0), href: "/admin/messages" },
        ].map((k) => (
          <div key={k.l} className="bg-white p-5">
            <p className="text-xs tracking-wide text-muted uppercase">{k.l}</p>
            <p className="mt-2 font-serif text-3xl">{k.href ? <Link href={k.href} className="hover:text-gold-deep">{k.v}</Link> : k.v}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="bg-white p-6">
          <div className="flex items-center justify-between"><h2 className="font-serif text-2xl">Dernières commandes</h2><Link href="/admin/commandes" className="text-sm text-gold-deep">Tout voir →</Link></div>
          <table className="mt-4 w-full text-sm">
            <tbody className="divide-y divide-sand">
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className="py-3"><Link href={`/admin/commandes/${o.id}`} className="font-semibold hover:text-gold-deep">{o.reference}</Link></td>
                  <td>{o.customer_name}</td>
                  <td className="hidden text-muted sm:table-cell">{dateTime(o.created_at)}</td>
                  <td>{STATUS_LABELS[o.status]}</td>
                  <td className="text-right font-semibold">{money(o.total)}</td>
                </tr>
              ))}
              {!recent.length && <tr><td className="py-6 text-muted">Aucune commande pour le moment.</td></tr>}
            </tbody>
          </table>
        </section>
        <div className="space-y-6">
          <section className="bg-white p-6">
            <h2 className="font-serif text-2xl">Cours actuels</h2>
            <ul className="mt-3 space-y-1 text-sm">
              {rates.map((r) => <li key={r.karat} className="flex justify-between"><span>{r.karat}K</span><span>{money(r.sell_per_gram)} / {money(r.buy_per_gram)}</span></li>)}
            </ul>
            <Link href="/admin/cours" className="mt-4 inline-block text-sm text-gold-deep">Modifier →</Link>
          </section>
          <section className="bg-white p-6">
            <h2 className="font-serif text-2xl">Stock faible</h2>
            <ul className="mt-3 space-y-1 text-sm">
              {low.map((p) => <li key={p.id} className="flex justify-between"><Link href={`/admin/produits/${p.id}`} className="hover:text-gold-deep">{p.name}</Link><span className={p.stock ? "" : "text-danger"}>{p.stock}</span></li>)}
              {!low.length && <li className="text-muted">Rien à signaler.</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
