"use client";

import { useSyncExternalStore } from "react";
import { QUANTITE_MAX } from "@/lib/commande";

/** Le panier vit sur l'appareil : seulement des identifiants et des quantités, jamais de prix. */
export type LignePanier = { id: number; quantite: number };

const CLE = "nabd-el-atlas:panier";
const VIDE: LignePanier[] = [];
const abonnes = new Set<() => void>();
let lignes: LignePanier[] | null = null;

function lire(): LignePanier[] {
  try {
    const brut: unknown = JSON.parse(localStorage.getItem(CLE) ?? "[]");
    if (!Array.isArray(brut)) return VIDE;
    return brut.filter(
      (l): l is LignePanier =>
        Number.isInteger(l?.id) && Number.isInteger(l?.quantite) && l.quantite >= 1 && l.quantite <= QUANTITE_MAX,
    );
  } catch {
    return VIDE;
  }
}

function instantane() {
  return (lignes ??= lire());
}

function ecrire(suivantes: LignePanier[]) {
  lignes = suivantes;
  try {
    localStorage.setItem(CLE, JSON.stringify(suivantes));
  } catch {
    // Navigation privée ou stockage plein : le panier reste valable pour cette visite.
  }
  abonnes.forEach((prevenir) => prevenir());
}

function abonner(prevenir: () => void) {
  const autreOnglet = (e: StorageEvent) => {
    if (e.key !== CLE && e.key !== null) return;
    lignes = null;
    prevenir();
  };
  abonnes.add(prevenir);
  window.addEventListener("storage", autreOnglet);
  return () => {
    abonnes.delete(prevenir);
    window.removeEventListener("storage", autreOnglet);
  };
}

export const usePanier = () => useSyncExternalStore(abonner, instantane, () => VIDE);

export function changerQuantite(id: number, quantite: number) {
  const bornee = Math.min(QUANTITE_MAX, Math.max(0, quantite));
  const actuelles = instantane();
  if (bornee === 0) ecrire(actuelles.filter((l) => l.id !== id));
  else if (actuelles.some((l) => l.id === id)) ecrire(actuelles.map((l) => (l.id === id ? { id, quantite: bornee } : l)));
  else ecrire([...actuelles, { id, quantite: bornee }]);
}

export function ajouterAuPanier(id: number, quantite = 1) {
  const deja = instantane().find((l) => l.id === id)?.quantite ?? 0;
  changerQuantite(id, deja + quantite);
}

export const viderPanier = () => ecrire([]);
