import { requireAdmin } from "@/lib/auth";
import { getRates } from "@/lib/data";
import { getUsdRate } from "@/lib/currency";
import { dateTime } from "@/lib/format";
import { updateRates } from "../../actions";

export default async function RatesAdmin({ searchParams }: PageProps<"/admin/cours">) {
  await requireAdmin();
  const [rates, sp, usd] = await Promise.all([getRates(), searchParams, getUsdRate()]);
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-serif text-4xl">Cours de l&apos;or</h1>
      <p className="text-sm text-muted">Tous les prix du site sont recalculés instantanément à partir de ces cours (prix = poids × (cours + façon), affiché en dollars au taux ci-dessous). Dernière mise à jour : {rates[0] ? dateTime(rates[0].updated_at) : "—"}.</p>
      {sp.ok && <p className="bg-emerald/10 p-3 text-sm text-emerald">✓ Cours enregistrés, prix du site mis à jour.</p>}
      <form action={updateRates} className="bg-white p-6">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs tracking-wide text-muted uppercase"><th className="pb-3">Carat</th><th className="pb-3">Vente (EGP/g)</th><th className="pb-3">Rachat (EGP/g)</th></tr></thead>
          <tbody>
            {[24, 21, 18].map((k) => {
              const r = rates.find((x) => x.karat === k);
              return (
                <tr key={k}>
                  <td className="py-2 font-serif text-xl">{k}K</td>
                  <td className="py-2 pr-3"><input name={`sell_${k}`} type="number" step="0.01" min="1" defaultValue={r?.sell_per_gram} className="field" required /></td>
                  <td className="py-2"><input name={`buy_${k}`} type="number" step="0.01" min="1" defaultValue={r?.buy_per_gram} className="field" required /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-6 border-t hairline pt-5">
          <label className="label" htmlFor="usd_egp">Taux du dollar : EGP pour 1 $</label>
          <input id="usd_egp" name="usd_egp" type="number" step="0.01" min="1" defaultValue={usd} className="field max-w-xs" required />
          <p className="mt-2 text-xs text-muted">Les prix sont calculés en EGP puis affichés en dollars sur le site : prix en $ = prix en EGP ÷ ce taux.</p>
        </div>
        <button className="btn btn-dark mt-6">Enregistrer les cours</button>
      </form>
    </div>
  );
}
