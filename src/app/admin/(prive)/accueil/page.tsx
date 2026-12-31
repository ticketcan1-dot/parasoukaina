import type { Metadata } from "next";
import { exigerAdmin } from "@/lib/session";
import { lireReglages } from "../donnees";
import { FormulaireAccueil } from "./formulaire";

export const metadata: Metadata = { title: "Accueil" };

export default async function Page() {
  const { titreAccueil, texteAccueil, photoAccueil } = await lireReglages(await exigerAdmin());
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl">Page d’accueil</h1>
      <p className="mt-1 text-doux">Les produits en vitrine sont ceux cochés « Mettre en avant » dans leur fiche.</p>
      <FormulaireAccueil titre={titreAccueil} texte={texteAccueil} photo={photoAccueil} />
    </div>
  );
}
