"use client";

import { useState, useTransition } from "react";
import { Texte, TexteLong } from "@/components/admin/champs";
import { deplacerRayon, enregistrerRayon, supprimerRayon, type Reponse } from "../actions";

type Rayon = { id: number; nom: string; description: string; sousRayons: string[]; total: number };

function useEnvoi() {
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [succes, setSucces] = useState(false);
  const [envoi, demarrer] = useTransition();
  const envoyer = (action: () => Promise<Reponse | void>) =>
    demarrer(async () => {
      setErreurs({});
      setSucces(false);
      try {
        const r = await action();
        if (r && !r.ok) setErreurs(r.erreurs);
        else setSucces(true);
      } catch {
        setErreurs({ general: "Non enregistré. Vérifiez votre connexion et réessayez." });
      }
    });
  return { erreurs, succes, envoi, envoyer };
}

function Champs({ rayon, erreurs }: { rayon?: Rayon; erreurs: Record<string, string> }) {
  const cle = rayon?.id ?? "nouveau";
  return (
    <>
      <Texte nom={`nom-${cle}`} libelle="Nom" defaultValue={rayon?.nom} erreur={erreurs.nom} />
      <Texte nom={`description-${cle}`} libelle="Description" defaultValue={rayon?.description} erreur={erreurs.description} />
      <TexteLong nom={`sousRayons-${cle}`} libelle="Sous-rayons" aide="Un par ligne." rows={4} defaultValue={rayon?.sousRayons.join("\n")} />
      {erreurs.general && <p role="alert" className="text-sm text-erreur">{erreurs.general}</p>}
    </>
  );
}

function lire(formulaire: HTMLFormElement, cle: number | "nouveau") {
  const f = new FormData(formulaire);
  const t = (nom: string) => String(f.get(`${nom}-${cle}`) ?? "");
  return { nom: t("nom"), description: t("description"), sousRayons: t("sousRayons") };
}

export function FicheRayon({ rayon, premier, dernier }: { rayon: Rayon; premier: boolean; dernier: boolean }) {
  const { erreurs, succes, envoi, envoyer } = useEnvoi();
  const fleche = "inline-flex size-11 items-center justify-center rounded-lg text-vert hover:bg-brume disabled:text-tablette";
  return (
    <details className="group">
      <summary className="flex items-center gap-3 py-2">
        <span className="grow">
          <span className="font-bold text-vert group-hover:underline">{rayon.nom}</span>
          <span className="ml-3 text-sm text-doux">{rayon.total} produit{rayon.total > 1 ? "s" : ""}</span>
        </span>
        <button type="button" className={fleche} disabled={premier || envoi} aria-label={`Monter ${rayon.nom}`} onClick={(e) => { e.preventDefault(); envoyer(() => deplacerRayon(rayon.id, -1)); }}>↑</button>
        <button type="button" className={fleche} disabled={dernier || envoi} aria-label={`Descendre ${rayon.nom}`} onClick={(e) => { e.preventDefault(); envoyer(() => deplacerRayon(rayon.id, 1)); }}>↓</button>
      </summary>
      <form className="space-y-4 pb-7 pt-3" onSubmit={(e) => { e.preventDefault(); const saisie = lire(e.currentTarget, rayon.id); envoyer(() => enregistrerRayon(rayon.id, saisie)); }}>
        <Champs rayon={rayon} erreurs={erreurs} />
        <div className="flex flex-wrap items-center gap-5">
          <button type="submit" disabled={envoi} className="bouton min-h-11">Enregistrer</button>
          <button type="button" disabled={envoi} className="min-h-11 text-sm text-erreur hover:underline" onClick={() => { if (confirm(`Supprimer le rayon « ${rayon.nom} » ?`)) envoyer(() => supprimerRayon(rayon.id)); }}>Supprimer</button>
          <p role="status" className="text-sm text-vert">{succes ? "Enregistré" : ""}</p>
        </div>
      </form>
    </details>
  );
}

export function AjoutRayon() {
  const { erreurs, envoi, envoyer } = useEnvoi();
  return (
    <details className="mt-8">
      <summary className="lien inline-flex min-h-11 items-center">Ajouter un rayon</summary>
      <form className="space-y-4 pt-3" onSubmit={(e) => { e.preventDefault(); const saisie = lire(e.currentTarget, "nouveau"); envoyer(() => enregistrerRayon(null, saisie)); }}>
        <Champs erreurs={erreurs} />
        <button type="submit" disabled={envoi} className="bouton min-h-11">Ajouter le rayon</button>
      </form>
    </details>
  );
}
