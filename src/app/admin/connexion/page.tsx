import type { Metadata } from "next";
import Image from "next/image";
import { TITRE_SITE } from "@/lib/site";
import { FormulaireConnexion } from "./formulaire";

export const metadata: Metadata = { title: "Connexion" };

export default function Page() {
  return (
    <main className="flex grow items-center justify-center bg-brume px-5 py-12">
      <div className="w-full max-w-sm rounded-lg bg-white p-7">
        <Image src="/logo-complet.webp" alt={TITRE_SITE} width={720} height={720} unoptimized priority className="mx-auto size-40" />
        <h1 className="mt-5 text-center text-xl">Gestion du site</h1>
        <FormulaireConnexion />
      </div>
    </main>
  );
}
