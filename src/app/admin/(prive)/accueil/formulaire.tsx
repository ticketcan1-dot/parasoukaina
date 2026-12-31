"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Texte, TexteLong } from "@/components/admin/champs";
import { enregistrerAccueil } from "../actions";
import { reduirePhoto, type Photo } from "../produits/reduire-photo";

export function FormulaireAccueil({ titre, texte, photo: actuelle }: { titre: string; texte: string; photo: string }) {
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [succes, setSucces] = useState(false);
  const [photo, setPhoto] = useState<Photo | null | undefined>(undefined);
  const [envoi, demarrer] = useTransition();
  const adresse = photo ? photo.grande : photo === undefined && actuelle ? `/images/${actuelle}/grande` : null;

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErreurs({});
    setSucces(false);
    demarrer(async () => {
      try {
        const r = await enregistrerAccueil({ titreAccueil: String(f.get("titreAccueil")), texteAccueil: String(f.get("texteAccueil")), photo });
        if (r.ok) setSucces(true);
        else setErreurs(r.erreurs);
      } catch {
        setErreurs({ general: "Non enregistré. Vérifiez votre connexion et réessayez." });
      }
    });
  }

  return (
    <form onSubmit={envoyer} noValidate className="mt-6 space-y-5">
      <Texte nom="titreAccueil" libelle="Titre" maxLength={80} defaultValue={titre} erreur={erreurs.titreAccueil} />
      <TexteLong nom="texteAccueil" libelle="Texte sous le titre" maxLength={240} defaultValue={texte} erreur={erreurs.texteAccueil} />
      <div>
        <p className="text-sm font-bold">Photo de la parapharmacie</p>
        <p className="text-xs text-doux">Façade ou comptoir, en largeur. Affichée avec votre adresse et vos horaires.</p>
        {adresse && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={adresse} alt="Photo de la parapharmacie" className="mt-2 aspect-[3/2] w-full max-w-md object-cover" />
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-5">
          <label className="bouton bouton-clair min-h-11 cursor-pointer px-4 text-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-vert">
            {adresse ? "Changer la photo" : "Ajouter une photo"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const fichier = e.target.files?.[0];
                e.target.value = "";
                if (!fichier) return;
                try {
                  setPhoto(await reduirePhoto(fichier));
                } catch (erreur) {
                  setErreurs({ photo: erreur instanceof Error ? erreur.message : "Photo illisible." });
                }
              }}
            />
          </label>
          {adresse && <button type="button" onClick={() => setPhoto(actuelle ? null : undefined)} className="min-h-11 text-sm text-doux hover:underline">Retirer</button>}
        </div>
        {erreurs.photo && <p role="alert" className="mt-1.5 text-sm text-erreur">{erreurs.photo}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-5 border-t border-trait pt-6">
        <button type="submit" disabled={envoi} className="bouton">{envoi ? "Enregistrement…" : "Enregistrer"}</button>
        <p role="status" className="text-sm font-bold text-vert">{succes ? "Accueil enregistré" : ""}</p>
        <p role="alert" className="text-sm text-erreur">{erreurs.general}</p>
      </div>
    </form>
  );
}
