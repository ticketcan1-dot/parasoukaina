import type { Metadata } from "next";
import { EntetePage } from "@/components/entete-page";
import { ListeFiltrable } from "@/components/liste-filtrable";
import { getProduits, getRayons } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Tous les produits", alternates: { canonical: "/produits" } };

export default async function Page() {
  const [produits, rayons] = await Promise.all([getProduits({ type: "tout" }), getRayons()]);
  return (
    <div className="conteneur">
      <EntetePage titre="Tous les produits" />
      <ListeFiltrable produits={produits} onglets="rayon" ordreOnglets={rayons.map((r) => r.nom)} />
    </div>
  );
}
