"use client";

import { useActionState, useState } from "react";
import { seConnecter } from "./actions";

export function FormulaireConnexion() {
  const [erreur, action, envoi] = useActionState(seConnecter, "");
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);
  return (
    <form action={action} className="mt-5 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="champ" aria-invalid={Boolean(erreur)} />
      </div>
      <div>
        <label htmlFor="motdepasse" className="mb-1.5 block text-sm font-bold">Mot de passe</label>
        <div className="relative">
          <input id="motdepasse" name="motdepasse" type={visible ? "text" : "password"} autoComplete="current-password" required className="champ pr-24" aria-invalid={Boolean(erreur)} aria-describedby="erreur-connexion" />
          <button type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible} className="absolute inset-y-0 right-1 px-3 text-sm font-bold text-vert">{visible ? "Masquer" : "Afficher"}</button>
        </div>
      </div>
      <p id="erreur-connexion" role="alert" className="text-sm text-erreur empty:hidden">{erreur}</p>
      <button type="submit" disabled={envoi} className="bouton w-full">{envoi ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
