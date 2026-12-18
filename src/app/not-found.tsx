import Link from "next/link";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { d } = await getI18n();
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 text-center">
      <div>
        <p className="eyebrow">{d.notFound.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{d.notFound.title}</h1>
        <p className="mt-3 text-ink-soft">{d.notFound.text}</p>
        <Link href="/boutique" className="btn btn-dark mt-8">{d.notFound.back}</Link>
      </div>
    </div>
  );
}
