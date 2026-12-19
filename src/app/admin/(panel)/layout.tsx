import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration", robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/cours", label: "Cours de l'or" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/commandes", label: "Commandes" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/compte", label: "Mon compte" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f3ec] md:flex-row">
      <aside className="bg-ink text-ivory md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="p-6">
          <p className="font-serif text-xl tracking-[0.18em]">AMIRA <span className="gold-text">AL DAHAB</span></p>
          <p className="text-[10px] tracking-[0.2em] text-ivory/50 uppercase">Administration</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 px-3 py-2.5 text-sm text-ivory/80 hover:bg-ivory/10 hover:text-ivory">{n.label}</Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 pb-4 md:absolute md:bottom-0 md:block md:space-y-2 md:p-6">
          <p className="text-xs text-ivory/60">Connecté : <span className="text-ivory">{admin.name}</span></p>
          <Link href="/" target="_blank" className="block text-xs text-gold-light hover:underline">Voir le site ↗</Link>
          <form action={logout}><button className="text-xs text-ivory/60 hover:text-ivory">Se déconnecter</button></form>
        </div>
      </aside>
      <main className="flex-1 p-5 md:p-10">{children}</main>
    </div>
  );
}
