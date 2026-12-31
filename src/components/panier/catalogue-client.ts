"use client";

import { useEffect, useState } from "react";
import type { ProduitCarte } from "@/lib/catalogue";

let chargement: Promise<ProduitCarte[]> | null = null;

/** Le catalogue est un fichier en cache, partagé par la recherche et le panier. */
export function chargerCatalogue(): Promise<ProduitCarte[]> {
  return (chargement ??= fetch("/api/catalogue")
    .then((r) => {
      if (!r.ok) throw new Error(`Catalogue indisponible (${r.status})`);
      return r.json() as Promise<ProduitCarte[]>;
    })
    .catch((erreur) => {
      chargement = null;
      throw erreur;
    }));
}

export function rafraichirCatalogue() {
  chargement = null;
  return chargerCatalogue();
}

export function useCatalogue(actif: boolean) {
  const [produits, setProduits] = useState<ProduitCarte[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    if (!actif) return;
    let monte = true;
    chargerCatalogue().then(
      (p) => {
        if (!monte) return;
        setProduits(p);
        setErreur(false);
      },
      () => monte && setErreur(true),
    );
    return () => {
      monte = false;
    };
  }, [actif, essai]);
  return { produits, erreur, reessayer: () => setEssai((n) => n + 1), remplacer: setProduits };
}
