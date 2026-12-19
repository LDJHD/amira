"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<{ error?: string; login?: string }, FormData>(login, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <label className="label" htmlFor="login">Identifiant ou e-mail</label>
        <input id="login" name="login" defaultValue={state?.login} className="field" autoComplete="username" autoCapitalize="none" autoFocus required />
      </div>
      <div>
        <label className="label" htmlFor="password">Mot de passe</label>
        <input id="password" name="password" type="password" className="field" autoComplete="current-password" required />
      </div>
      {state?.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
      <button className="btn btn-dark w-full" disabled={pending}>{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
