"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { ProduitCarte } from "@/lib/catalogue";
import { totalCommande } from "@/lib/commande";
import { formaterPrix } from "@/lib/prix";
import { Visuel } from "../visuel";
import { Compteur } from "./boutons";
import { useCatalogue } from "./catalogue-client";
import { changerQuantite, usePanier } from "./stockage";

export type LigneDetaillee = { produit: ProduitCarte; quantite: number };

/** Associe le panier de l'appareil aux prix et disponibilités actuels. */
export function usePanierDetaille() {
  const panier = usePanier();
  const catalogue = useCatalogue(panier.length > 0);
  const lignes = useMemo<LigneDetaillee[] | null>(() => {
    if (panier.length === 0) return [];
    if (!catalogue.produits) return null;
    const parId = new Map(catalogue.produits.map((p) => [p.id, p]));
    return panier.flatMap((l) => {
      const produit = parId.get(l.id);
      return produit ? [{ produit, quantite: l.quantite }] : [];
    });
  }, [panier, catalogue.produits]);
  const commandables = lignes?.filter((l) => l.produit.disponible) ?? [];
  const total = totalCommande(commandables.map((l) => ({ prix: l.produit.prix, quantite: l.quantite })));
  return { lignes, commandables, total, ...catalogue };
}

export function LignesPanier({ lignes, onNaviguer }: { lignes: LigneDetaillee[]; onNaviguer?: () => void }) {
  return (
    <ul className="divide-y divide-trait">
      {lignes.map(({ produit, quantite }) => (
        <li key={produit.id} className="flex gap-4 py-5">
          <div className={`h-24 w-20 shrink-0 border-b-4 border-tablette ${produit.disponible ? "" : "opacity-45"}`}>
            <Visuel produit={produit} />
          </div>
          <div className="min-w-0 grow">
            <p className="text-xs font-bold text-doux">{produit.marque}</p>
            <Link href={`/produit/${produit.slug}`} onClick={onNaviguer} className="text-sm font-semibold hover:underline">
              {produit.nom}
            </Link>
            <p className="text-xs text-doux">{produit.contenance}</p>
            {produit.disponible ? (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Compteur valeur={quantite} min={0} max={produit.stock} onChange={(q) => changerQuantite(produit.id, q)} nom={produit.nom} />
                <p className="font-extrabold text-vert">{formaterPrix(produit.prix * quantite)}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-erreur">Épuisé : ce produit ne sera pas commandé.</p>
            )}
            {produit.disponible && produit.stock !== null && quantite >= produit.stock && (
              <p className={`mt-1 text-xs font-bold ${quantite > produit.stock ? "text-erreur" : "text-doux"}`}>Il en reste {produit.stock}.</p>
            )}
            <button
              type="button"
              onClick={() => changerQuantite(produit.id, 0)}
              className="mt-1 inline-flex min-h-8 items-center text-xs text-doux underline underline-offset-4 hover:text-encre"
            >
              Retirer<span className="sr-only"> {produit.nom}</span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
