"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Case, Texte, TexteLong } from "@/components/admin/champs";
import type { Reglages } from "@/lib/reglages";
import { enregistrerReglages } from "../actions";

const enSaisie = (centimes: number | null) => (centimes === null ? "" : (centimes / 100).toFixed(centimes % 100 ? 2 : 0).replace(".", ","));

export function FormulaireReglages({ reglages: r }: { reglages: Reglages }) {
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [succes, setSucces] = useState(false);
  const [envoi, demarrer] = useTransition();

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (nom: string) => String(f.get(nom) ?? "").trim();
    setErreurs({});
    setSucces(false);
    demarrer(async () => {
      try {
        const reponse = await enregistrerReglages({
          telephone: t("telephone"), adresse: t("adresse"), horaires: t("horaires"), lienMaps: t("lienMaps"), bandeau: t("bandeau"),
          livraisonActive: f.has("livraisonActive"), infoLivraison: t("infoLivraison"),
          fraisLivraison: t("fraisLivraison"), livraisonGratuiteDes: t("livraisonGratuiteDes"),
          instagram: t("instagram"), facebook: t("facebook"), modeDemo: !f.has("ouvert"),
        });
        if (reponse.ok) setSucces(true);
        else setErreurs(reponse.erreurs);
      } catch {
        setErreurs({ general: "Non enregistré. Vérifiez votre connexion et réessayez." });
      }
    });
  }

  const titre = "border-t border-trait pt-6 text-lg";
  return (
    <form onSubmit={envoyer} noValidate className="mt-6 space-y-5">
      <h2 className="text-lg">Coordonnées</h2>
      <Texte nom="telephone" libelle="Numéro WhatsApp" placeholder="06 12 34 56 78" aide="Les clients vous écrivent sur ce numéro. Sans numéro, les boutons WhatsApp sont masqués." type="tel" defaultValue={r.telephone} erreur={erreurs.telephone} />
      <TexteLong nom="adresse" libelle="Adresse" defaultValue={r.adresse} erreur={erreurs.adresse} />
      <TexteLong nom="horaires" libelle="Horaires" aide="Une ligne par jour ou par plage." rows={4} defaultValue={r.horaires} erreur={erreurs.horaires} />
      <Texte nom="lienMaps" libelle="Lien Google Maps" type="url" defaultValue={r.lienMaps} erreur={erreurs.lienMaps} />
      <Texte nom="instagram" libelle="Instagram" type="url" placeholder="https://www.instagram.com/…" defaultValue={r.instagram} erreur={erreurs.instagram} />
      <Texte nom="facebook" libelle="Facebook" type="url" placeholder="https://www.facebook.com/…" defaultValue={r.facebook} erreur={erreurs.facebook} />
      <h2 className={titre}>Livraison</h2>
      <Case nom="livraisonActive" libelle="Proposer la livraison" aide="Sinon, seul le retrait à la parapharmacie est proposé." defaultChecked={r.livraisonActive} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Texte nom="fraisLivraison" libelle="Frais de livraison (DH)" aide="Vide : « à confirmer »." inputMode="decimal" defaultValue={enSaisie(r.fraisLivraison)} erreur={erreurs.fraisLivraison} />
        <Texte nom="livraisonGratuiteDes" libelle="Livraison offerte dès (DH)" aide="Vide : jamais offerte." inputMode="decimal" defaultValue={enSaisie(r.livraisonGratuiteDes)} erreur={erreurs.livraisonGratuiteDes} />
      </div>
      <TexteLong nom="infoLivraison" libelle="Information affichée au client" rows={2} defaultValue={r.infoLivraison} erreur={erreurs.infoLivraison} />
      <h2 className={titre}>Site</h2>
      <TexteLong nom="bandeau" libelle="Bannière défilante en haut du site" aide="Une ligne par message. Vos promotions en cours s’y ajoutent toutes seules." rows={4} maxLength={400} defaultValue={r.bandeau} erreur={erreurs.bandeau} />
      <Case nom="ouvert" libelle="Site ouvert au public" aide="À cocher quand les produits et les prix sont les vôtres. Le site devient visible sur Google et la mention « Site en préparation » disparaît." defaultChecked={!r.modeDemo} />
      <div className="flex flex-wrap items-center gap-5 border-t border-trait pt-6">
        <button type="submit" disabled={envoi} className="bouton">{envoi ? "Enregistrement…" : "Enregistrer"}</button>
        <p role="status" className="text-sm font-bold text-vert">{succes ? "Réglages enregistrés" : ""}</p>
        <p role="alert" className="text-sm text-erreur">{erreurs.general ?? (Object.keys(erreurs).length ? "Certains champs sont à corriger." : "")}</p>
      </div>
    </form>
  );
}
