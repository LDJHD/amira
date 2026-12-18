"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { placeOrder, type OrderState } from "@/lib/actions";
import ProductImage from "@/components/ProductImage";
import { useLiveQuote } from "@/components/useLiveQuote";
import { useI18n } from "@/i18n/client";
import { shippingFor } from "@/lib/pricing";
import { useCart } from "@/store/cart";

type StoreOpt = { id: number; name: string; address: string };

const PAYMENTS = [
  { v: "cod", delivery: true, pickup: false },
  { v: "store", delivery: false, pickup: true },
  { v: "instapay", delivery: true, pickup: true },
  { v: "transfer", delivery: true, pickup: true },
] as const;

export default function CheckoutForm({ stores }: { stores: StoreOpt[] }) {
  const { d, fmt, money, grams, option } = useI18n();
  const K = d.checkout;
  const C = d.common;
  const { mounted, items, quote } = useLiveQuote();
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  const [delivery, setDelivery] = useState<"delivery" | "pickup">("delivery");
  const [payment, setPayment] = useState("cod");
  const [state, action, pending] = useActionState<OrderState, FormData>(placeOrder, { ok: false });

  useEffect(() => {
    if (state.ok && state.reference) {
      clear();
      router.push(`/commande/confirmation/${state.reference}`);
    }
  }, [state, clear, router]);

  if (!mounted) return <div className="h-80 animate-pulse bg-cream" />;
  if (!items.length && !state.ok)
    return (
      <div className="border hairline bg-white p-8 text-center sm:p-14">
        <p className="font-serif text-2xl">{C.emptyCart}</p>
        <Link href="/boutique" className="btn btn-dark mt-6">{C.discover}</Link>
      </div>
    );

  const subtotal = quote?.subtotal ?? 0;
  const shipping = shippingFor(subtotal, delivery);
  const fe = state.fieldErrors ?? {};
  const payOpts = PAYMENTS.filter((p) => (delivery === "delivery" ? p.delivery : p.pickup));
  const selectedPayment: string = payOpts.some((p) => p.v === payment) ? payment : payOpts[0].v;

  const err = (k: string) => fe[k] && <p className="mt-1 text-xs text-danger">{fe[k]}</p>;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]"
    >
      <input type="hidden" name="cart" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty, option: i.option })))} />
      <div className="space-y-10">
        <section>
          <h2 className="font-serif text-2xl">{K.s1}</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="name">{K.name}</label><input id="name" name="name" className="field" autoComplete="name" required />{err("name")}</div>
            <div><label className="label" htmlFor="phone">{K.phone}</label><input id="phone" name="phone" className="field" inputMode="tel" autoComplete="tel" placeholder="+20 1XX XXX XXXX" dir="ltr" required />{err("phone")}</div>
            <div><label className="label" htmlFor="email">{K.email}</label><input id="email" name="email" type="email" className="field" autoComplete="email" />{err("email")}</div>
          </div>
        </section>

        <section>
          <h2 className="font-serif text-2xl">{K.s2}</h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {([
              { v: "delivery", l: C.insuredDelivery, d: shippingFor(subtotal, "delivery") === 0 ? K.deliveryFree : fmt(K.deliveryDetail, { p: money(shippingFor(subtotal, "delivery")) }) },
              { v: "pickup", l: C.pickup, d: K.pickupDetail },
            ] as const).map((o) => (
              <label key={o.v} className={`cursor-pointer border p-4 sm:p-5 ${delivery === o.v ? "border-ink bg-white" : "hairline"}`}>
                <input type="radio" name="delivery" value={o.v} checked={delivery === o.v} onChange={() => setDelivery(o.v)} className="sr-only" />
                <p className="font-semibold">{o.l}</p>
                <p className="text-sm text-muted">{o.d}</p>
              </label>
            ))}
          </div>
          {delivery === "delivery" ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_2fr]">
              <div><label className="label" htmlFor="city">{K.city}</label><input id="city" name="city" className="field" placeholder={K.cityPh} />{err("city")}</div>
              <div><label className="label" htmlFor="address">{K.address}</label><input id="address" name="address" className="field" placeholder={K.addressPh} />{err("address")}</div>
            </div>
          ) : (
            <div className="mt-5 space-y-2">
              {stores.map((s, idx) => (
                <label key={s.id} className="flex cursor-pointer items-start gap-3 border hairline bg-white p-4 has-[:checked]:border-ink">
                  <input type="radio" name="store_id" value={s.id} defaultChecked={idx === 0} className="mt-1 accent-[#b8872e]" />
                  <span><span className="font-semibold">{s.name}</span><br /><span className="text-sm text-muted">{s.address}</span></span>
                </label>
              ))}
              {err("store_id")}
            </div>
          )}
        </section>

        <section>
          <h2 className="font-serif text-2xl">{K.s3}</h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {payOpts.map((p) => (
              <label key={p.v} className={`cursor-pointer border p-4 sm:p-5 ${selectedPayment === p.v ? "border-ink bg-white" : "hairline"}`}>
                <input type="radio" name="payment" value={p.v} checked={selectedPayment === p.v} onChange={() => setPayment(p.v)} className="sr-only" />
                <p className="font-semibold">{K.payments[p.v].l}</p>
                <p className="text-sm text-muted">{K.payments[p.v].d}</p>
              </label>
            ))}
          </div>
          {err("payment")}
          <div className="mt-5">
            <label className="label" htmlFor="notes">{K.notes}</label>
            <textarea id="notes" name="notes" rows={3} className="field" />
          </div>
        </section>
      </div>

      <aside className="h-fit border hairline bg-white p-5 sm:p-7 lg:sticky lg:top-44">
        <h2 className="font-serif text-2xl">{K.yourOrder}</h2>
        <ul className="mt-5 space-y-4">
          {items.map((i) => {
            const q = quote?.items.find((x) => x.key === i.key);
            return (
              <li key={i.key} className="flex gap-3">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-cream">
                  <ProductImage art={i.art} id={`co${i.key}`} name={i.name} image_url={i.image_url} weight_g={i.weight_g} karat={i.karat} />
                  <span className="absolute -end-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-ink text-[10px] text-ivory">{i.qty}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium leading-tight">{i.name}</p>
                  <p className="text-xs text-muted">{i.option ? `${option(i.option)} · ` : ""}{i.karat}K · {grams(i.weight_g)}</p>
                  {q && !q.available && <p className="text-xs text-danger">{C.stockLow}</p>}
                </div>
                <p className="shrink-0 text-sm font-semibold">{money((q?.price ?? i.price) * i.qty)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="mt-6 space-y-2 border-t hairline pt-4 text-sm">
          <div className="flex justify-between"><dt>{C.subtotal}</dt><dd>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{delivery === "pickup" ? C.pickup : C.insuredDelivery}</dt><dd>{shipping ? money(shipping) : C.offeredM}</dd></div>
          <div className="flex justify-between border-t hairline pt-3 text-xl font-semibold"><dt>{C.total}</dt><dd>{money(subtotal + shipping)}</dd></div>
        </dl>
        {state.error && <p className="mt-4 bg-danger/10 p-3 text-sm text-danger" role="alert">{state.error}</p>}
        <button className="btn btn-dark mt-6 w-full" disabled={pending || !quote}>
          {pending ? K.saving : K.confirm}
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          {K.callNote}
        </p>
      </aside>
    </form>
  );
}
