"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "@/lib/actions";
import { useI18n } from "@/i18n/client";

export default function ContactForm() {
  const { d } = useI18n();
  const C = d.contact;
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { ok: false });
  if (state.ok)
    return (
      <div className="grid place-items-center border hairline bg-white p-8 text-center sm:p-12">
        <div>
          <p className="font-serif text-3xl">{C.received}</p>
          <p className="mt-2 text-ink-soft">{C.callback}</p>
        </div>
      </div>
    );
  return (
    <form action={action} className="space-y-4 border hairline bg-white p-5 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">{C.name}</label><input id="c-name" name="name" className="field" required /></div>
        <div><label className="label" htmlFor="c-phone">{C.phone}</label><input id="c-phone" name="phone" className="field" inputMode="tel" dir="ltr" required /></div>
      </div>
      <div>
        <label className="label" htmlFor="c-subject">{C.subject}</label>
        <select id="c-subject" name="subject" className="field">
          {(Object.keys(C.subjects) as (keyof typeof C.subjects)[]).map((k) => <option key={k} value={k}>{C.subjects[k]}</option>)}
        </select>
      </div>
      <div><label className="label" htmlFor="c-msg">{C.message}</label><textarea id="c-msg" name="message" rows={5} className="field" required /></div>
      {state.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
      <button className="btn btn-dark w-full" disabled={pending}>{pending ? C.sending : C.send}</button>
    </form>
  );
}
