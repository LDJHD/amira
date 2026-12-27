import type { Metadata } from "next";
import ContactForm from "./ContactForm";
import { SITE, whatsappLink } from "@/lib/format";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).d.meta.contact, alternates: { canonical: "/contact" } };
}

export default async function ContactPage() {
  const { d } = await getI18n();
  const C = d.contact;
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 py-10 pb-24 md:grid-cols-[1fr_1.3fr] md:gap-12 md:px-8 md:py-12">
      <div>
        <p className="eyebrow">{C.eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">{C.title}</h1>
        <p className="mt-4 text-ink-soft">{C.intro}</p>
        <div className="mt-8 space-y-3 text-sm">
          <a href={whatsappLink(d.whatsapp.hello)} target="_blank" rel="noreferrer" className="btn w-full bg-[#1f8f4e] text-white hover:bg-[#17703d]">WhatsApp</a>
          <a href={SITE.tiktok} target="_blank" rel="noreferrer" className="btn btn-outline w-full" dir="ltr">TikTok @amira_aldahab</a>
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
