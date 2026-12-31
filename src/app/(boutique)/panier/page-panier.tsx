"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { rafraichirCatalogue } from "@/components/panier/catalogue-client";
import { LignesPanier, usePanierDetaille } from "@/components/panier/contenu";
import { changerQuantite, viderPanier } from "@/components/panier/stockage";
import { formaterPrix } from "@/lib/prix";
import { fraisPour, type Reglages } from "@/lib/reglages";
import { lienWhatsApp, messageCommande } from "@/lib/whatsapp";
import { garderCommande } from "../commande/derniere-commande";
import { passerCommande } from "./actions";

type Props = Pick<Reglages, "livraisonActive" | "infoLivraison" | "telephone" | "fraisLivraison" | "livraisonGratuiteDes">;
type Mode = "livraison" | "retrait";

export function PagePanier({ livraisonActive, infoLivraison, telephone, ...tarifs }: Props) {
  const router = useRouter();
  const formulaire = useRef<HTMLFormElement>(null);
  const { lignes, commandables, total: sousTotal, erreur, reessayer, remplacer } = usePanierDetaille();
  const [mode, setMode] = useState<Mode>(livraisonActive ? "livraison" : "retrait");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [avis, setAvis] = useState("");
  const [envoi, demarrer] = useTransition();
  const frais = mode === "livraison" ? fraisPour(tarifs, sousTotal) : 0;
  const total = sousTotal + (frais ?? 0);

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const champs = new FormData(e.currentTarget);
    const lire = (nom: string) => String(champs.get(nom) ?? "").trim();
    const client = { nom: lire("nom"), telephone: lire("telephone"), mode, ville: lire("ville"), adresse: lire("adresse"), note: lire("note") };
    setErreurs({});
    setAvis("");
    demarrer(async () => {
      let resultat: Awaited<ReturnType<typeof passerCommande>> | { ok: true; reference: null; lien: string; total: number; frais: number | null };
      try {
        resultat = await passerCommande({ ...client, lignes: commandables.map((l) => ({ id: l.produit.id, quantite: l.quantite })) });
      } catch {
        // Serveur injoignable : on garde la vente en préparant le message WhatsApp sur l'appareil.
        if (!telephone) {
          setAvis("Votre commande n’est pas partie. Vérifiez votre connexion et réessayez.");
          return;
        }
        if (client.nom.length < 2 || client.telephone.length < 8) {
          setAvis("Indiquez votre nom et votre téléphone, puis réessayez.");
          return;
        }
        const message = messageCommande({
          reference: null,
          ...client,
          frais,
          lignes: commandables.map(({ produit: p, quantite }) => ({ nom: `${p.nom} ${p.contenance}`, marque: p.marque, prix: p.prix, quantite })),
        });
        resultat = { ok: true, reference: null, lien: lienWhatsApp(telephone, message), total, frais };
      }
      if (resultat.ok) {
        garderCommande({ reference: resultat.reference, lien: resultat.lien, total: resultat.total, frais: resultat.frais, mode });
        router.push("/commande");
        viderPanier();
        return;
      }
      if ("manque" in resultat) {
        setAvis("Le stock a changé pour un produit de votre panier. Vérifiez les quantités, puis renvoyez la commande.");
        for (const { id, reste } of resultat.manque) if (reste > 0) changerQuantite(id, reste);
        rafraichirCatalogue().then(remplacer, () => {});
        return;
      }
      setErreurs(resultat.erreurs);
      const premier = Object.keys(resultat.erreurs)[0];
      const champ = formulaire.current?.elements.namedItem(premier);
      if (champ instanceof HTMLElement) champ.focus();
    });
  }

  function effacerErreur(e: FormEvent<HTMLFormElement>) {
    const { name } = e.target as HTMLInputElement;
    if (erreurs[name]) setErreurs((e) => Object.fromEntries(Object.entries(e).filter(([champ]) => champ !== name)));
  }

  return (
    <div className="conteneur min-h-[60vh]">
      <h1 className="pb-2 pt-8 text-2xl lg:pt-12 lg:text-3xl">Votre panier</h1>
      {erreur ? (
        <p className="py-6">Le panier n’a pas pu être chargé. Vérifiez votre connexion. <button type="button" className="lien" onClick={reessayer}>Réessayer</button></p>
      ) : lignes === null ? (
        <p className="py-6 text-doux">Chargement du panier…</p>
      ) : lignes.length === 0 ? (
        <div className="py-6">
          <p>Votre panier est vide.</p>
          <Link href="/produits" className="bouton mt-5">Voir tous les produits</Link>
        </div>
      ) : (
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <LignesPanier lignes={lignes} />
            <dl className="space-y-1.5 border-t border-trait py-5">
              {mode === "livraison" && (
                <>
                  <div className="flex justify-between"><dt>Produits</dt><dd>{formaterPrix(sousTotal)}</dd></div>
                  <div className="flex justify-between"><dt>Livraison</dt><dd>{frais === null ? "à confirmer" : frais === 0 ? "offerte" : formaterPrix(frais)}</dd></div>
                </>
              )}
              <div className="flex items-baseline justify-between"><dt className="font-bold">Total</dt><dd className="text-xl font-extrabold text-vert">{formaterPrix(total)}</dd></div>
            </dl>
            {mode === "livraison" && tarifs.livraisonGratuiteDes !== null && frais !== 0 && (
              <p className="text-sm font-bold text-or">Plus que {formaterPrix(tarifs.livraisonGratuiteDes - sousTotal)} pour la livraison offerte.</p>
            )}
          </div>
          <form ref={formulaire} onSubmit={envoyer} onInput={effacerErreur} noValidate className="self-start bg-brume p-5 sm:p-8 max-sm:-mx-5">
            <h2 className="text-xl">Vos coordonnées</h2>
            <p className="mt-1 text-sm text-doux">Elles servent uniquement à préparer votre commande.</p>
            <div className="mt-5 space-y-4">
              <Champ nom="nom" libelle="Nom complet" arabe="الاسم الكامل" erreur={erreurs.nom} autoComplete="name" />
              <Champ nom="telephone" libelle="Téléphone" arabe="رقم الهاتف" erreur={erreurs.telephone} type="tel" autoComplete="tel" inputMode="tel" />
              {livraisonActive && (
                <fieldset>
                  <legend className="mb-1.5 text-sm font-bold">Comment recevoir la commande ?</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Choix valeur="livraison" mode={mode} onChange={setMode}>Livraison <Arabe>توصيل</Arabe></Choix>
                    <Choix valeur="retrait" mode={mode} onChange={setMode}>Retrait sur place <Arabe>استلام</Arabe></Choix>
                  </div>
                  {erreurs.mode && <p className="mt-1.5 text-sm text-erreur">{erreurs.mode}</p>}
                </fieldset>
              )}
              {mode === "livraison" && (
                <>
                  <p className="text-sm text-doux">{infoLivraison}</p>
                  <Champ nom="ville" libelle="Ville" arabe="المدينة" erreur={erreurs.ville} autoComplete="address-level2" />
                  <Champ nom="adresse" libelle="Adresse" arabe="العنوان" erreur={erreurs.adresse} autoComplete="street-address" />
                </>
              )}
              <Champ nom="note" libelle="Remarque (facultatif)" arabe="ملاحظة" erreur={erreurs.note} long />
            </div>
            <p role="alert" className="mt-4 text-sm font-semibold text-erreur empty:hidden">{avis || erreurs.lignes || ""}</p>
            <button type="submit" disabled={envoi || commandables.length === 0} className="bouton mt-5 w-full">
              {envoi ? "Envoi…" : <>Commander <Arabe>اطلب الآن</Arabe></>}
            </button>
            <p className="mt-3 text-sm text-doux">Paiement à la réception. La parapharmacie vous appelle pour confirmer.</p>
          </form>
        </div>
      )}
    </div>
  );
}

function Choix({ valeur, mode, onChange, children }: { valeur: Mode; mode: Mode; onChange: (m: Mode) => void; children: ReactNode }) {
  return (
    <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border bg-white px-3.5 font-semibold ${mode === valeur ? "border-vert" : "border-[#9fb1a2]"}`}>
      <input type="radio" name="mode" value={valeur} checked={mode === valeur} onChange={() => onChange(valeur)} className="size-5 accent-vert" />
      {children}
    </label>
  );
}

const Arabe = ({ children }: { children: string }) => <span lang="ar" dir="rtl" className="font-arabe font-semibold">{children}</span>;

type ChampProps = { nom: string; arabe: string; libelle: string; erreur?: string; long?: boolean } & React.InputHTMLAttributes<HTMLInputElement>;

function Champ({ nom, libelle, arabe, erreur, long, ...reste }: ChampProps) {
  const commun = {
    id: `champ-${nom}`,
    name: nom,
    className: "champ",
    "aria-invalid": Boolean(erreur),
    "aria-describedby": erreur ? `erreur-${nom}` : undefined,
  };
  return (
    <div>
      <label htmlFor={commun.id} className="mb-1.5 flex justify-between text-sm font-bold">{libelle} <span className="text-doux"><Arabe>{arabe}</Arabe></span></label>
      {long ? <textarea {...commun} rows={2} maxLength={400} /> : <input {...reste} {...commun} />}
      {erreur && <p id={`erreur-${nom}`} className="mt-1.5 text-sm text-erreur">{erreur}</p>}
    </div>
  );
}
