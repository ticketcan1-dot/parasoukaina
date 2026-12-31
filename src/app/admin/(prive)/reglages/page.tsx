import type { Metadata } from "next";
import { exigerAdmin } from "@/lib/session";
import { lireReglages } from "../donnees";
import { FormulaireReglages } from "./formulaire";

export const metadata: Metadata = { title: "Réglages" };

export default async function Page() {
  const base = await exigerAdmin();
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl">Réglages</h1>
      <FormulaireReglages reglages={await lireReglages(base)} />
    </div>
  );
}
