import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { toggleMessage } from "../../actions";

type Msg = { id: number; name: string; phone: string; subject: string; message: string; handled: number; created_at: Date };

export default async function MessagesAdmin() {
  await requireAdmin();
  const rows = await query<Msg>("SELECT * FROM contact_messages ORDER BY handled, created_at DESC LIMIT 200");
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="font-serif text-4xl">Messages</h1>
      <div className="space-y-3">
        {rows.map((m) => (
          <article key={m.id} className={`bg-white p-5 ${m.handled ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{m.name} · <a href={`tel:${m.phone}`} className="font-normal hover:text-gold-deep">{m.phone}</a></p>
                <p className="text-xs text-muted">{dateTime(m.created_at)} · {m.subject}</p>
              </div>
              <form action={toggleMessage}>
                <input type="hidden" name="id" value={m.id} />
                <button className="border hairline px-3 py-1.5 text-xs hover:border-ink">{m.handled ? "Marquer non traité" : "Marquer traité"}</button>
              </form>
            </div>
            <p className="mt-3 text-sm whitespace-pre-line">{m.message}</p>
          </article>
        ))}
        {!rows.length && <p className="bg-white p-8 text-center text-muted">Aucun message.</p>}
      </div>
    </div>
  );
}
