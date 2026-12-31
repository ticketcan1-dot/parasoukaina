"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { formaterPrix } from "@/lib/prix";
import { chercher } from "@/lib/recherche";
import { unParProduit } from "@/lib/tailles";
import { IconeRecherche } from "./icones";
import { useCatalogue } from "./panier/catalogue-client";
import { Visuel } from "./visuel";

const SUGGESTIONS = 5;

export function Recherche({ className = "" }: { className?: string }) {
  const router = useRouter();
  const id = useId();
  const zone = useRef<HTMLFormElement>(null);
  const [texte, setTexte] = useState("");
  const [actif, setActif] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const { produits } = useCatalogue(actif);
  const resultats = useMemo(() => (produits ? unParProduit(chercher(produits, texte)) : []), [produits, texte]);
  const visible = ouvert && texte.trim().length >= 2 && produits !== null;
  const adresse = `/recherche?q=${encodeURIComponent(texte.trim())}`;
  const fermer = () => {
    setOuvert(false);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <form
      ref={zone}
      role="search"
      action="/recherche"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!texte.trim()) return;
        fermer();
        router.push(adresse);
      }}
      onBlur={(e) => !zone.current?.contains(e.relatedTarget) && setOuvert(false)}
      onKeyDown={(e) => e.key === "Escape" && setOuvert(false)}
    >
      <label htmlFor={id} className="sr-only">Rechercher un produit</label>
      <input
        id={id}
        name="q"
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Produit, marque…"
        value={texte}
        onFocus={() => {
          setActif(true);
          setOuvert(true);
        }}
        onChange={(e) => {
          setTexte(e.target.value);
          setOuvert(true);
        }}
        className="champ pr-12"
      />
      <button type="submit" aria-label="Rechercher" className="absolute right-0.5 top-0.5 inline-flex size-11 items-center justify-center rounded-lg text-vert">
        <IconeRecherche />
      </button>
      <p role="status" className="sr-only">
        {visible ? `${resultats.length} résultat${resultats.length > 1 ? "s" : ""}` : ""}
      </p>
      {visible && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-lg border border-tablette bg-white shadow-[0_12px_32px_rgb(2_40_14/0.14)]">
          {resultats.length === 0 ? (
            <p className="p-4 text-sm text-doux">Aucun produit pour « {texte.trim()} ». Essayez une marque ou un mot plus court.</p>
          ) : (
            <>
              <ul>
                {resultats.slice(0, SUGGESTIONS).map((p) => (
                  <li key={p.id}>
                    <Link href={`/produit/${p.slug}`} onClick={() => { setOuvert(false); setTexte(""); }} className="flex items-center gap-3 px-3 py-2 hover:bg-brume focus-visible:bg-brume">
                      <span className="h-12 w-10 shrink-0"><Visuel produit={p} /></span>
                      <span className="min-w-0 grow text-sm">
                        <span className="block text-xs font-bold text-doux">{p.marque}</span>
                        <span className="block truncate font-semibold">{p.nom}</span>
                      </span>
                      <span className="shrink-0 text-sm font-extrabold text-vert">{p.disponible ? formaterPrix(p.prix) : "Épuisé"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {resultats.length > SUGGESTIONS && (
                <Link href={adresse} onClick={() => setOuvert(false)} className="block border-t border-trait px-4 py-3 text-sm font-bold text-vert hover:bg-brume">
                  Voir les {resultats.length} résultats
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </form>
  );
}
