"use client";

import { useI18n } from "@/i18n/client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { d } = useI18n();
  const db = /ECONNREFUSED|ER_ACCESS_DENIED|ER_BAD_DB|DATABASE_URL|ER_NO_SUCH_TABLE/.test(error.message);
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 text-center">
      <div className="max-w-md">
        <p className="eyebrow">{d.error.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl">{d.error.title}</h1>
        <p className="mt-3 text-ink-soft">{db ? d.error.db : d.error.retryLater}</p>
        <button type="button" onClick={reset} className="btn btn-dark mt-8">{d.error.retry}</button>
      </div>
    </div>
  );
}
