import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration", robots: { index: false } };

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4">
      <div className="w-full max-w-sm bg-ivory p-10">
        <p className="text-center font-serif text-2xl tracking-[0.2em]">AMIRA <span className="gold-text">AL DAHAB</span></p>
        <p className="mt-1 text-center text-xs tracking-[0.2em] text-muted uppercase">Espace gestion</p>
        <LoginForm />
      </div>
    </div>
  );
}
