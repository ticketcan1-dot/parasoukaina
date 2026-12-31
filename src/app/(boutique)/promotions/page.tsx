import type { Metadata } from "next";
import Link from "next/link";
import { EntetePage } from "@/components/entete-page";
import { ListeFiltrable } from "@/components/liste-filtrable";
import { getProduits, getRayons } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Promotions", alternates: { canonical: "/promotions" } };

export default async function Page() {
  const [produits, rayons] = await Promise.all([getProduits({ type: "promotions" }), getRayons()]);
  return (
    <div className="conteneur">
      <EntetePage titre="Promotions" description="Les produits à prix réduit en ce moment." />
      {produits.length > 0 ? (
        <ListeFiltrable produits={produits} onglets="rayon" ordreOnglets={rayons.map((r) => r.nom)} />
      ) : (
        <p className="py-10">Pas de promotion en ce moment. <Link href="/produits" className="lien">Voir tous les produits</Link></p>
      )}
    </div>
  );
}
