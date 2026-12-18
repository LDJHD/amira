import type { Order, OrderItem } from "@/lib/data";
import { getI18n } from "@/i18n/server";
import type { Locale } from "@/i18n/config";

const STEPS_DELIVERY = ["pending", "confirmed", "preparing", "shipped", "delivered"];
const STEPS_PICKUP = ["pending", "confirmed", "preparing", "ready", "delivered"];

export default async function OrderSummary({ order, items, locale }: { order: Order; items: OrderItem[]; locale?: Locale }) {
  const { d, fmt, money, grams, dateTime, option } = await getI18n(locale);
  const C = d.common;
  const status = d.order.status as Record<string, string>;
  const stepLabels = d.order.steps as Record<string, string>;
  const pay = d.checkout.payments as Record<string, { l: string }>;
  const steps = order.delivery_method === "pickup" ? STEPS_PICKUP : STEPS_DELIVERY;
  const idx = steps.indexOf(order.status);
  return (
    <div className="border hairline bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline p-4 sm:p-6">
        <div>
          <p className="eyebrow">{d.order.order}</p>
          <p className="font-serif text-2xl sm:text-3xl" dir="ltr">{order.reference}</p>
          <p className="text-xs text-muted">{fmt(d.order.placed, { d: dateTime(order.created_at) })}</p>
        </div>
        <span className={`px-3 py-1.5 text-xs font-semibold tracking-[0.14em] uppercase ${order.status === "cancelled" ? "bg-danger/10 text-danger" : "bg-gold/15 text-gold-deep"}`}>
          {status[order.status] ?? order.status}
        </span>
      </div>

      {order.status !== "cancelled" && (
        <ol className="grid grid-cols-5 gap-1 border-b hairline px-3 py-5 text-center text-[9px] leading-tight tracking-wide uppercase sm:px-6 sm:text-[11px]">
          {steps.map((s, i) => (
            <li key={s} className={i <= idx ? "text-ink" : "text-muted/60"}>
              <span className={`mx-auto mb-2 block h-1.5 ${i <= idx ? "bg-gold" : "bg-sand"}`} />
              {stepLabels[s]}
            </li>
          ))}
        </ol>
      )}

      <ul className="divide-y divide-sand px-4 sm:px-6">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-4 text-sm">
            <div className="min-w-0">
              <p className="font-medium">{i.name} {i.quantity > 1 && <span className="text-muted">× {i.quantity}</span>}</p>
              <p className="text-xs text-muted">{fmt(C.ref, { sku: i.sku })}{i.option_label ? ` · ${option(i.option_label)}` : ""} · {i.karat}K · {grams(i.weight_g)} · {C.rate} {money(i.rate_per_gram)} {C.perGram} · {C.making} {money(i.making_per_gram)} {C.perGram}</p>
            </div>
            <p className="shrink-0 font-semibold">{money(i.line_total)}</p>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-1 gap-6 border-t hairline p-4 text-sm sm:grid-cols-2 sm:p-6">
        <div>
          <p className="label">{order.delivery_method === "pickup" ? C.pickupShort : C.delivery}</p>
          {order.delivery_method === "pickup" ? <p>{order.store_name ?? C.store}</p> : <p>{order.address}<br />{order.city}</p>}
          <p className="label mt-4">{C.payment}</p>
          <p>{pay[order.payment_method]?.l ?? order.payment_method}</p>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between"><dt>{C.subtotal}</dt><dd>{money(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{C.delivery}</dt><dd>{order.shipping ? money(order.shipping) : C.offered}</dd></div>
          <div className="flex justify-between border-t hairline pt-2 text-lg font-semibold"><dt>{C.total}</dt><dd>{money(order.total)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
