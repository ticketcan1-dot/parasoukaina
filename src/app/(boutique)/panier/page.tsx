import type { Metadata } from "next";
import { getReglages } from "@/lib/catalogue";
import { PagePanier } from "./page-panier";

export const metadata: Metadata = { title: "Votre panier", robots: { index: false } };

export default async function Page() {
  const { livraisonActive, infoLivraison, telephone, fraisLivraison, livraisonGratuiteDes } = await getReglages();
  return <PagePanier {...{ livraisonActive, infoLivraison, telephone, fraisLivraison, livraisonGratuiteDes }} />;
}
