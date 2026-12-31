"use client";

import { useEffect, useRef, useState } from "react";
import { QUANTITE_MAX } from "@/lib/commande";
import { IconeCoche, IconeMoins, IconePanier, IconePlus } from "../icones";
import { ajouterAuPanier, usePanier } from "./stockage";

export const ID_PANNEAU_PANIER = "panneau-panier";

export function ouvrirPanneau(id: string) {
  const panneau = document.getElementById(id);
  if (panneau instanceof HTMLDialogElement && !panneau.open) panneau.showModal();
}

export function BoutonAjoutRapide({ id, nom }: { id: number; nom: string }) {
  const [ajoute, setAjoute] = useState(false);
  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuterie.current), []);
  return (
    <>
      <button
        type="button"
        aria-label={`Ajouter au panier : ${nom}`}
        onClick={() => {
          ajouterAuPanier(id);
          setAjoute(true);
          clearTimeout(minuterie.current);
          minuterie.current = setTimeout(() => setAjoute(false), 1600);
        }}
        className={`relative z-10 -mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
          ajoute ? "border-vert bg-vert text-white" : "border-tablette bg-white text-vert hover:border-vert"
        }`}
      >
        {ajoute ? <IconeCoche /> : <IconePlus />}
      </button>
      <span role="status" className="sr-only">
        {ajoute ? `${nom} ajouté au panier` : ""}
      </span>
    </>
  );
}

export function Compteur({
  valeur,
  onChange,
  min = 1,
  max,
  nom,
}: {
  valeur: number;
  onChange: (v: number) => void;
  min?: number;
  /** Quantité en stock. null : non suivie. */
  max?: number | null;
  nom: string;
}) {
  const bouton =
    "inline-flex size-11 items-center justify-center text-vert hover:bg-brume disabled:text-tablette disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={`Quantité, ${nom}`} className="inline-flex items-center rounded-lg border border-[#9fb1a2]">
      <button type="button" className={`${bouton} rounded-l-lg`} aria-label="Diminuer" disabled={valeur <= min} onClick={() => onChange(valeur - 1)}>
        <IconeMoins />
      </button>
      <span className="min-w-8 text-center font-bold" aria-live="polite">
        {valeur}
      </span>
      <button type="button" className={`${bouton} rounded-r-lg`} aria-label="Augmenter" disabled={valeur >= Math.min(QUANTITE_MAX, max ?? QUANTITE_MAX)} onClick={() => onChange(valeur + 1)}>
        <IconePlus />
      </button>
    </div>
  );
}

export function AjoutProduit({ id, nom, max }: { id: number; nom: string; max: number | null }) {
  const [quantite, setQuantite] = useState(1);
  return (
    <div className="flex gap-3">
      <Compteur valeur={quantite} onChange={setQuantite} max={max} nom={nom} />
      <button
        type="button"
        className="bouton grow"
        onClick={() => {
          ajouterAuPanier(id, quantite);
          setQuantite(1);
          ouvrirPanneau(ID_PANNEAU_PANIER);
        }}
      >
        Ajouter au panier
      </button>
    </div>
  );
}

export function BoutonPanier() {
  const nombre = usePanier().reduce((n, l) => n + l.quantite, 0);
  return (
    <button
      type="button"
      onClick={() => ouvrirPanneau(ID_PANNEAU_PANIER)}
      className="relative inline-flex h-11 items-center gap-2 rounded-lg px-2 font-bold text-vert hover:bg-brume sm:px-3"
    >
      <IconePanier />
      <span className="sr-only sm:not-sr-only">Panier</span>
      {nombre > 0 && (
        <span className="absolute -right-0.5 top-0 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-vert px-1.5 text-[0.75rem] leading-none text-white sm:static">
          {nombre}
          <span className="sr-only"> article{nombre > 1 ? "s" : ""}</span>
        </span>
      )}
    </button>
  );
}
