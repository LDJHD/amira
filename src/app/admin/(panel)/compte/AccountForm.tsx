"use client";

import { useActionState } from "react";
import { updateAccount } from "../../actions";

type State = { error?: string; login?: string; name?: string };

export default function AccountForm({ login, name }: { login: string; name: string }) {
  const [state, action, pending] = useActionState<State, FormData>(updateAccount, {});
  return (
    <form action={action} className="space-y-5 bg-white p-6">
      <div>
        <label className="label" htmlFor="name">Nom affiché</label>
        <input id="name" name="name" defaultValue={state.name ?? name} className="field" autoComplete="name" required />
      </div>
      <div>
        <label className="label" htmlFor="login">Identifiant ou e-mail</label>
        <input id="login" name="login" defaultValue={state.login ?? login} className="field" autoComplete="username" autoCapitalize="none" required />
      </div>
      <div className="grid grid-cols-1 gap-5 border-t hairline pt-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="new_password">Nouveau mot de passe</label>
          <input id="new_password" name="new_password" type="password" minLength={10} className="field" autoComplete="new-password" />
        </div>
        <div>
          <label className="label" htmlFor="confirm_password">Répétez-le</label>
          <input id="confirm_password" name="confirm_password" type="password" className="field" autoComplete="new-password" />
        </div>
        <p className="text-xs text-muted sm:col-span-2">Laissez vide pour garder le mot de passe actuel. Le changer déconnecte vos autres appareils.</p>
      </div>
      <div className="border-t hairline pt-5">
        <label className="label" htmlFor="password">Mot de passe actuel (pour confirmer)</label>
        <input id="password" name="password" type="password" className="field" autoComplete="current-password" required />
      </div>
      {state.error && <p className="bg-danger/10 p-3 text-sm text-danger" role="alert">{state.error}</p>}
      <button className="btn btn-dark" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
    </form>
  );
}
