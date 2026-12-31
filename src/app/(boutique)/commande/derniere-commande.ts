"use client";

import { useSyncExternalStore } from "react";

export type DerniereCommande = { reference: string | null; lien: string; total: number; frais: number | null; mode: "livraison" | "retrait" };

const CLE = "nabd-el-atlas:commande";
let brutLu: string | null = null;
let valeur: DerniereCommande | null = null;

/** Gardée le temps de la visite, pour pouvoir rouvrir WhatsApp si besoin. */
export function garderCommande(commande: DerniereCommande) {
  try {
    sessionStorage.setItem(CLE, JSON.stringify(commande));
  } catch {
    brutLu = "memoire";
    valeur = commande;
  }
}

function lire(): DerniereCommande | null {
  if (brutLu === "memoire") return valeur;
  const brut = sessionStorage.getItem(CLE);
  if (brut !== brutLu) {
    brutLu = brut;
    valeur = brut ? (JSON.parse(brut) as DerniereCommande) : null;
  }
  return valeur;
}

const sansAbonnement = () => () => {};

/** undefined pendant le rendu serveur, null si aucune commande n'est en cours. */
export const useDerniereCommande = () => useSyncExternalStore<DerniereCommande | null | undefined>(sansAbonnement, lire, () => undefined);
