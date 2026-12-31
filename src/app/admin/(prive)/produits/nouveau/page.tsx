import type { Metadata } from "next";
import { exigerAdmin } from "@/lib/session";
import { choixFormulaire } from "../donnees";
import { FormulaireProduit } from "../formulaire";

export const metadata: Metadata = { title: "Nouveau produit" };

export default async function Page() {
  const base = await exigerAdmin();
  return (
    <>
      <h1 className="text-2xl">Nouveau produit</h1>
      <FormulaireProduit {...await choixFormulaire(base)} />
    </>
  );
}
