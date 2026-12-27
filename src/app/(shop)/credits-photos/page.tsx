import type { Metadata } from "next";
import { PHOTO_CREDITS } from "@/lib/photo-credits";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.credits, alternates: { canonical: "/credits-photos" } };
}

export default async function CreditsPage() {
  const { d } = await getI18n();
  const C = d.credits;
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-8 md:py-16">
      <p className="eyebrow">{C.eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl md:text-5xl">{C.title}</h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        {C.intro}
      </p>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.file} className="flex gap-4 border hairline bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.file} alt="" loading="lazy" className="h-20 w-20 shrink-0 object-cover" />
            <div className="min-w-0 text-sm">
              <p className="truncate font-medium" title={c.title}>{c.title || C.untitled}</p>
              <p className="text-muted">{c.author}</p>
              <p className="text-xs text-muted">
                {c.license}
                {c.source && <> · <a href={c.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{C.source}</a></>}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
