"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { EntetePage } from "@/components/entete-page";
import { ListeFiltrable } from "@/components/liste-filtrable";
import { useCatalogue } from "@/components/panier/catalogue-client";
import { chercher } from "@/lib/recherche";
import { unParProduit } from "@/lib/tailles";

export function Resultats({ rayons }: { rayons: string[] }) {
  const requete = (useSearchParams().get("q") ?? "").trim();
  const { produits, erreur, reessayer } = useCatalogue(true);
  const resultats = useMemo(() => (produits ? unParProduit(chercher(produits, requete)) : null), [produits, requete]);
  return (
    <>
      <EntetePage titre={requete ? `Résultats pour « ${requete} »` : "Recherche"} />
      {erreur ? (
        <p>La recherche n’a pas pu aboutir. Vérifiez votre connexion. <button type="button" className="lien" onClick={reessayer}>Réessayer</button></p>
      ) : resultats === null ? (
        <p className="text-doux">Recherche en cours…</p>
      ) : resultats.length > 0 ? (
        <ListeFiltrable key={requete} produits={resultats} onglets="rayon" ordreOnglets={rayons} />
      ) : (
        <p>
          {requete ? "Aucun produit trouvé. Essayez une marque ou un mot plus court, ou " : "Tapez un nom de produit ou une marque, ou "}
          <Link href="/produits" className="lien">parcourez tous les produits</Link>.
        </p>
      )}
    </>
  );
}
