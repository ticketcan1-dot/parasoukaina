"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Visuel } from "@/components/visuel";
import { formaterPrix } from "@/lib/prix";
import { chercher } from "@/lib/recherche";
import { STOCK_BAS } from "@/lib/commande";
import { reglerProduit } from "../actions";

export type ProduitListe = {
  id: number; nom: string; marque: string; contenance: string; rayon: string; prix: number; ancienPrix: number | null;
  disponible: boolean; stock: number | null; publie: boolean; forme: string; teinte: string; imageId: string | null;
};

const ETATS = {
  tous: ["Tous les états", () => true],
  epuises: ["Épuisés", (p: ProduitListe) => !p.disponible],
  bientot: ["Bientôt épuisés", (p: ProduitListe) => p.stock !== null && p.stock > 0 && p.stock <= STOCK_BAS],
  masques: ["Masqués du site", (p: ProduitListe) => !p.publie],
  promotions: ["En promotion", (p: ProduitListe) => p.ancienPrix !== null],
  sansphoto: ["Sans photo", (p: ProduitListe) => !p.imageId],
} as const satisfies Record<string, readonly [string, (p: ProduitListe) => boolean]>;

const PAR_PAGE = 50;

export function ListeProduits({ produits }: { produits: ProduitListe[] }) {
  const [texte, setTexte] = useState("");
  const [rayon, setRayon] = useState("");
  const [etat, setEtat] = useState<keyof typeof ETATS>("tous");
  const [affiches, setAffiches] = useState(PAR_PAGE);
  const nomsRayons = useMemo(() => [...new Set(produits.map((p) => p.rayon))].sort(), [produits]);
  const liste = useMemo(() => {
    const base = texte.trim() ? chercher(produits, texte) : produits;
    return base.filter((p) => (!rayon || p.rayon === rayon) && ETATS[etat][1](p));
  }, [produits, texte, rayon, etat]);
  return (
    <>
      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input type="search" aria-label="Chercher un produit" placeholder="Chercher un produit ou une marque" value={texte} onChange={(e) => setTexte(e.target.value)} className="champ" />
        <select aria-label="Rayon" value={rayon} onChange={(e) => setRayon(e.target.value)} className="champ">
          <option value="">Tous les rayons</option>
          {nomsRayons.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select aria-label="État" value={etat} onChange={(e) => setEtat(e.target.value as keyof typeof ETATS)} className="champ">
          {Object.entries(ETATS).map(([cle, [nom]]) => <option key={cle} value={cle}>{nom}</option>)}
        </select>
      </div>
      <p role="status" className="mt-4 text-sm text-doux">{liste.length} produit{liste.length > 1 ? "s" : ""}. Les changements de prix, de stock et de visibilité sont enregistrés aussitôt.</p>
      <ul className="mt-2 divide-y divide-trait border-y border-trait">
        {liste.slice(0, affiches).map((p) => <Ligne key={p.id} produit={p} />)}
      </ul>
      {liste.length === 0 && <p className="py-8">Aucun produit ne correspond.</p>}
      {liste.length > affiches && <button type="button" className="bouton bouton-clair mt-6" onClick={() => setAffiches((n) => n + PAR_PAGE)}>Afficher la suite</button>}
    </>
  );
}

function Ligne({ produit: p }: { produit: ProduitListe }) {
  const [message, setMessage] = useState<{ texte: string; erreur?: boolean } | null>(null);
  const [enCours, demarrer] = useTransition();
  const regler = (changement: Parameters<typeof reglerProduit>[1], succes: string) =>
    demarrer(async () => {
      try {
        const r = await reglerProduit(p.id, changement);
        setMessage(r.ok ? { texte: succes } : { texte: Object.values(r.erreurs)[0], erreur: true });
      } catch {
        setMessage({ texte: "Non enregistré. Vérifiez votre connexion et réessayez.", erreur: true });
      }
    });
  const enSaisie = (centimes: number) => (centimes / 100).toFixed(centimes % 100 ? 2 : 0).replace(".", ",");
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
      <div className="flex min-w-64 grow items-center gap-4">
        <div className="h-14 w-12 shrink-0"><Visuel produit={p} /></div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-doux">{p.marque}</p>
          <Link href={`/admin/produits/${p.id}`} className="text-sm font-bold hover:underline">{p.nom}</Link>
          <p className="text-xs text-doux">{[p.contenance, p.rayon].filter(Boolean).join(", ")}</p>
        </div>
      </div>
      <form
        key={p.prix}
        className="flex items-center gap-2"
        onSubmit={(e) => { e.preventDefault(); (e.currentTarget.elements.namedItem("prix") as HTMLInputElement).blur(); }}
      >
        <label className="flex items-center gap-1.5 text-sm">
          <span className="sr-only">Prix de {p.nom}</span>
          <input
            name="prix"
            inputMode="decimal"
            defaultValue={enSaisie(p.prix)}
            className="champ min-h-11 w-24 py-1.5 text-right font-bold"
            onBlur={(e) => { const v = e.target.value.trim(); if (v !== enSaisie(p.prix)) regler({ prix: v }, "Prix enregistré"); }}
          />
          DH
        </label>
        <span className="w-20 text-xs text-doux">{p.ancienPrix ? <s>{formaterPrix(p.ancienPrix)}</s> : null}</span>
      </form>
      {p.stock === null ? (
        <Interrupteur actif={p.disponible} nom={`${p.nom} en stock`} desactive={enCours} onChange={(v) => regler({ disponible: v }, v ? "En stock" : "Marqué épuisé")}>En stock</Interrupteur>
      ) : (
        <label className="flex items-center gap-1.5 text-sm">
          <span className="sr-only">Quantité en stock de {p.nom}</span>
          <input
            key={p.stock}
            inputMode="numeric"
            defaultValue={p.stock}
            className="champ min-h-11 w-18 py-1.5 text-right font-bold"
            onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
            onBlur={(e) => { const v = e.target.value.trim(); if (v !== String(p.stock)) regler({ stock: v }, "Quantité enregistrée"); }}
          />
          en stock
        </label>
      )}
      <Interrupteur actif={p.publie} nom={`${p.nom} visible sur le site`} desactive={enCours} onChange={(v) => regler({ publie: v }, v ? "Visible sur le site" : "Masqué du site")}>Visible</Interrupteur>
      <Link href={`/admin/produits/${p.id}`} className="lien inline-flex min-h-11 items-center text-sm">Modifier</Link>
      <p role="status" className={`w-full text-right text-xs empty:hidden ${message?.erreur ? "text-erreur" : "text-vert"}`}>{message?.texte}</p>
    </li>
  );
}

function Interrupteur({ actif, nom, desactive, onChange, children }: { actif: boolean; nom: string; desactive: boolean; onChange: (v: boolean) => void; children: string }) {
  return (
    <button type="button" role="switch" aria-checked={actif} aria-label={nom} disabled={desactive} onClick={() => onChange(!actif)} className="inline-flex min-h-11 items-center gap-2 text-sm disabled:opacity-60">
      <span className={`relative h-6 w-10 rounded-full transition-colors ${actif ? "bg-vert" : "bg-[#9fb1a2]"}`}>
        <span className={`absolute top-1 size-4 rounded-full bg-white transition-[left] ${actif ? "left-5" : "left-1"}`} />
      </span>
      {children}
    </button>
  );
}
