"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import type { ProduitCarte } from "@/lib/catalogue";
import { remise } from "@/lib/prix";
import { Etagere } from "./etagere";

const PAR_PAGE = 24;

type Props = {
  produits: ProduitCarte[];
  /** Ce que proposent les onglets : les sous-rayons d'un rayon, ou les rayons. */
  onglets: "sousRayon" | "rayon";
  /** Ordre d'affichage souhaité pour les onglets. */
  ordreOnglets?: string[];
  filtreMarque?: boolean;
};

const TRIS = {
  "": "Tri : sélection",
  "prix-croissant": "Prix croissant",
  "prix-decroissant": "Prix décroissant",
  remise: "Meilleures remises",
} as const;

const baisse = (p: ProduitCarte) => remise(p.prix, p.ancienPrix) ?? 0;

function trier(produits: ProduitCarte[], tri: string) {
  const copie = [...produits];
  if (tri === "prix-croissant") return copie.sort((a, b) => a.prix - b.prix);
  if (tri === "prix-decroissant") return copie.sort((a, b) => b.prix - a.prix);
  if (tri === "remise") return copie.sort((a, b) => baisse(b) - baisse(a));
  return copie;
}

export function ListeFiltrable(props: Props) {
  // La liste complète est dans la page dès le départ ; les filtres s'y ajoutent.
  return (
    <Suspense fallback={<Etagere produits={props.produits.slice(0, PAR_PAGE)} niveauTitre="h2" prioritaires={4} />}>
      <Filtres {...props} />
    </Suspense>
  );
}

function Filtres({ produits, onglets, ordreOnglets, filtreMarque = true }: Props) {
  const parametres = useSearchParams();
  const [affiches, setAffiches] = useState(PAR_PAGE);
  const onglet = parametres.get("type") ?? "";
  const marque = parametres.get("marque") ?? "";
  const tri = parametres.get("tri") ?? "";
  const enStock = parametres.get("stock") === "1";

  const choixOnglets = useMemo(() => {
    const presents = new Set(produits.map((p) => p[onglets]).filter((v): v is string => Boolean(v)));
    return ordreOnglets ? ordreOnglets.filter((o) => presents.has(o)) : [...presents];
  }, [produits, onglets, ordreOnglets]);
  const marques = useMemo(() => [...new Set(produits.map((p) => p.marque))].sort((a, b) => a.localeCompare(b, "fr")), [produits]);

  const resultat = useMemo(
    () =>
      trier(
        produits.filter((p) => (!onglet || p[onglets] === onglet) && (!marque || p.marque === marque) && (!enStock || p.disponible)),
        tri,
      ),
    [produits, onglets, onglet, marque, enStock, tri],
  );

  const regler = (cle: string, valeur: string) => {
    const suivants = new URLSearchParams(parametres);
    if (valeur) suivants.set(cle, valeur);
    else suivants.delete(cle);
    const requete = suivants.toString();
    window.history.replaceState(null, "", requete ? `?${requete}` : window.location.pathname);
    setAffiches(PAR_PAGE);
  };

  const classeOnglet = (choisi: boolean) =>
    `inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-1 text-sm font-bold ${
      choisi ? "border-vert text-vert" : "border-transparent text-doux hover:text-encre"
    }`;

  return (
    <>
      <div className="mb-6 border-b border-trait sm:mb-8">
        {choixOnglets.length > 1 && (
          <div role="group" aria-label="Filtrer par type" className="-mx-5 flex gap-5 overflow-x-auto overflow-y-hidden px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
            {["", ...choixOnglets].map((nom) => (
              <button key={nom} type="button" aria-pressed={onglet === nom} onClick={() => regler("type", nom)} className={classeOnglet(onglet === nom)}>
                {nom || "Tout"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:gap-x-5">
        <p role="status" className="mr-auto text-doux">
          {resultat.length} produit{resultat.length > 1 ? "s" : ""}
        </p>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold sm:order-last">
          <input type="checkbox" checked={enStock} onChange={(e) => regler("stock", e.target.checked ? "1" : "")} className="size-5 accent-vert" />
          En stock
        </label>
        <span className="h-0 basis-full sm:hidden" />
        {filtreMarque && marques.length > 1 && (
          <Selecteur nom="Marque" valeur={marque} onChange={(v) => regler("marque", v)}>
            <option value="">Marque : toutes</option>
            {marques.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Selecteur>
        )}
        <Selecteur nom="Trier par" valeur={tri} onChange={(v) => regler("tri", v)}>
          {Object.entries(TRIS).map(([valeur, libelle]) => (
            <option key={valeur} value={valeur}>{libelle}</option>
          ))}
        </Selecteur>
      </div>
      {resultat.length === 0 ? (
        <div className="py-10">
          <p>Aucun produit ne correspond à ces filtres.</p>
          <button
            type="button"
            className="lien mt-3"
            onClick={() => {
              const q = parametres.get("q");
              window.history.replaceState(null, "", q ? `?q=${encodeURIComponent(q)}` : window.location.pathname);
            }}
          >
            Effacer les filtres
          </button>
        </div>
      ) : (
        <Etagere produits={resultat.slice(0, affiches)} niveauTitre="h2" prioritaires={4} />
      )}
      {resultat.length > affiches && (
        <div className="mt-12 text-center">
          <button type="button" className="bouton bouton-clair" onClick={() => setAffiches((n) => n + PAR_PAGE)}>
            Afficher plus de produits
          </button>
        </div>
      )}
    </>
  );
}

function Selecteur({ nom, valeur, onChange, children }: { nom: string; valeur: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="min-w-0 max-sm:flex-1">
      <span className="sr-only">{nom}</span>
      <select value={valeur} onChange={(e) => onChange(e.target.value)} className="champ min-h-11 px-2.5 py-1.5 font-semibold sm:w-auto">
        {children}
      </select>
    </label>
  );
}
