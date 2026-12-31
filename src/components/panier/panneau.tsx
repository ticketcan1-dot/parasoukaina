"use client";

import Link from "next/link";
import { useRef } from "react";
import { formaterPrix } from "@/lib/prix";
import { IconeFermer } from "../icones";
import { ID_PANNEAU_PANIER } from "./boutons";
import { LignesPanier, usePanierDetaille } from "./contenu";

export function PanneauPanier() {
  const ref = useRef<HTMLDialogElement>(null);
  const { lignes, commandables, total, erreur, reessayer } = usePanierDetaille();
  const fermer = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      id={ID_PANNEAU_PANIER}
      aria-labelledby="titre-panier"
      className="panneau"
      onClick={(e) => e.target === e.currentTarget && fermer()}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-trait px-5 py-3">
          <h2 id="titre-panier" className="text-xl">Votre panier</h2>
          <button type="button" onClick={fermer} aria-label="Fermer le panier" className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-vert hover:bg-brume">
            <IconeFermer />
          </button>
        </div>
        <div className="grow overflow-y-auto px-5">
          {erreur ? (
            <div className="py-10">
              <p>Le panier n’a pas pu être chargé. Vérifiez votre connexion.</p>
              <button type="button" onClick={reessayer} className="lien mt-3">Réessayer</button>
            </div>
          ) : lignes === null ? (
            <p className="py-10 text-doux">Chargement du panier…</p>
          ) : lignes.length === 0 ? (
            <div className="py-10">
              <p>Votre panier est vide.</p>
              <Link href="/produits" onClick={fermer} className="lien mt-3 inline-block">Voir tous les produits</Link>
            </div>
          ) : (
            <LignesPanier lignes={lignes} onNaviguer={fermer} />
          )}
        </div>
        {commandables.length > 0 && (
          <div className="border-t border-trait bg-brume px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <div className="flex items-baseline justify-between">
              <p className="font-bold">Total</p>
              <p className="text-xl font-extrabold text-vert">{formaterPrix(total)}</p>
            </div>
            <Link href="/panier" onClick={fermer} className="bouton mt-3 w-full">Passer la commande</Link>
            <button type="button" onClick={fermer} className="mt-1 min-h-11 w-full text-sm font-bold text-vert underline-offset-4 hover:underline">
              Continuer mes achats
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
