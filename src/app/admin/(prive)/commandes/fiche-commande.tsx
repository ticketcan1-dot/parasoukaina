"use client";

import { useState, useTransition } from "react";
import { Texte } from "@/components/admin/champs";
import { IconeWhatsApp } from "@/components/icones";
import { LIBELLES_STATUT, STATUTS, type Commande, type Statut } from "@/lib/commande";
import { enJourLong } from "@/lib/dates";
import { formaterPrix } from "@/lib/prix";
import { TITRE_SITE } from "@/lib/site";
import { lienWhatsApp, normaliserTelephone } from "@/lib/whatsapp";
import { changerStatut, enregistrerSuivi, supprimerCommande } from "../actions";

const enSaisie = (centimes: number | null) => (centimes === null ? "" : (centimes / 100).toFixed(centimes % 100 ? 2 : 0).replace(".", ","));

export function FicheCommande({ commande: c, date }: { commande: Commande; date: string }) {
  const [enCours, demarrer] = useTransition();
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [succes, setSucces] = useState(false);
  const reponse = lienWhatsApp(
    c.telephone,
    `Bonjour ${c.nom}, ici la ${TITRE_SITE} au sujet de votre commande ${c.reference} (${formaterPrix(c.total)}).${c.dateLivraison ? ` ${c.mode === "livraison" ? "Livraison" : "Retrait"} prévu${c.mode === "livraison" ? "e" : ""} le ${enJourLong(c.dateLivraison)}.` : ""}`,
  );
  const executer = (action: () => Promise<unknown>) =>
    demarrer(async () => {
      setErreurs({});
      setSucces(false);
      try {
        const r = (await action()) as Awaited<ReturnType<typeof enregistrerSuivi>> | undefined;
        if (!r) return;
        if (r.ok) setSucces(true);
        else setErreurs(r.erreurs);
      } catch {
        setErreurs({ general: "Non enregistré. Vérifiez votre connexion et réessayez." });
      }
    });

  return (
    <article className={`grid gap-x-10 gap-y-4 py-6 lg:grid-cols-[1fr_1.4fr_17rem] ${enCours ? "opacity-50" : ""}`}>
      <div>
        <h2 className="text-lg">
          {c.reference}
          {!c.vue && <span className="ml-2 rounded-full bg-erreur px-2 py-0.5 align-middle text-xs font-bold tracking-normal text-white">Nouvelle</span>}
        </h2>
        <p className="text-sm text-doux">{date}</p>
        <p className="mt-2 font-bold">{c.nom}</p>
        <p><a href={`tel:+${normaliserTelephone(c.telephone)}`} className="hover:underline">{c.telephone}</a></p>
        <p className="text-sm">{c.mode === "livraison" ? `Livraison : ${c.adresse}, ${c.ville}` : "Retrait sur place"}</p>
        {c.dateLivraison && <p className="text-sm font-bold text-vert">Prévue {enJourLong(c.dateLivraison)}</p>}
        {c.note && <p className="mt-2 text-sm">Remarque du client : {c.note}</p>}
      </div>
      <div>
        <ul className="text-sm">
          {c.lignes.map((l) => (
            <li key={l.id} className="flex justify-between gap-4 border-b border-trait py-1.5">
              <span><span className="font-bold">{l.quantite} x</span> {l.marque} {l.nom} {l.contenance}</span>
              <span className="whitespace-nowrap">{formaterPrix(l.prix * l.quantite)}</span>
            </li>
          ))}
          {c.mode === "livraison" && (
            <li className="flex justify-between gap-4 border-b border-trait py-1.5">
              <span>Livraison</span><span>{c.frais === null ? "à confirmer" : c.frais === 0 ? "offerte" : formaterPrix(c.frais)}</span>
            </li>
          )}
        </ul>
        <p className="flex justify-between py-2 font-extrabold text-vert"><span>Total à encaisser</span><span>{formaterPrix(c.total)}</span></p>
      </div>
      <div className="flex flex-col gap-2">
        <label>
          <span className="sr-only">État de la commande {c.reference}</span>
          <select value={c.statut} disabled={enCours} onChange={(e) => { const s = e.target.value as Statut; executer(() => changerStatut(c.id, s)); }} className="champ min-h-11 py-1.5 font-bold">
            {STATUTS.map((s) => <option key={s} value={s}>{LIBELLES_STATUT[s]}</option>)}
          </select>
        </label>
        <a href={reponse} target="_blank" rel="noopener" className="bouton min-h-11 px-4 text-sm"><IconeWhatsApp /> Écrire au client</a>
        <details>
          <summary className="flex min-h-11 items-center text-sm font-bold text-vert hover:underline">Date, frais et note</summary>
          <form
            key={`${c.dateLivraison}-${c.frais}-${c.noteInterne}`}
            className="space-y-3 pb-2"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const t = (nom: string) => String(f.get(`${nom}-${c.id}`) ?? "");
              executer(() => enregistrerSuivi(c.id, { dateLivraison: t("date"), frais: t("frais"), noteInterne: t("interne") }));
            }}
          >
            <Texte nom={`date-${c.id}`} libelle={c.mode === "livraison" ? "Date de livraison" : "Date de retrait"} type="date" defaultValue={c.dateLivraison ?? ""} erreur={erreurs.dateLivraison} />
            {c.mode === "livraison" ? (
              <Texte nom={`frais-${c.id}`} libelle="Frais de livraison (DH)" inputMode="decimal" placeholder="à confirmer" defaultValue={enSaisie(c.frais)} erreur={erreurs.frais} />
            ) : (
              <input type="hidden" name={`frais-${c.id}`} value={enSaisie(c.frais)} />
            )}
            <Texte nom={`interne-${c.id}`} libelle="Note interne" aide="Visible par vous seul." defaultValue={c.noteInterne} erreur={erreurs.noteInterne} />
            <button type="submit" disabled={enCours} className="bouton bouton-clair min-h-11 w-full text-sm">Enregistrer</button>
          </form>
        </details>
        {c.noteInterne && <p className="text-sm text-doux">Note : {c.noteInterne}</p>}
        <p role="status" className="text-sm font-bold text-vert empty:hidden">{succes ? "Enregistré" : ""}</p>
        <p role="alert" className="text-sm text-erreur empty:hidden">{erreurs.general}</p>
        <button type="button" disabled={enCours} className="min-h-9 self-start text-sm text-doux hover:underline" onClick={() => { if (confirm(`Supprimer définitivement la commande ${c.reference} ?`)) executer(() => supprimerCommande(c.id)); }}>
          Supprimer
        </button>
      </div>
    </article>
  );
}
