import { requireAdmin } from "@/lib/auth";
import AccountForm from "./AccountForm";

export default async function AccountAdmin({ searchParams }: PageProps<"/admin/compte">) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-serif text-4xl">Mon compte</h1>
      {sp.ok && <p className="bg-emerald/10 p-3 text-sm text-emerald">✓ Compte mis à jour.</p>}
      <AccountForm login={admin.login} name={admin.name} />
    </div>
  );
}
