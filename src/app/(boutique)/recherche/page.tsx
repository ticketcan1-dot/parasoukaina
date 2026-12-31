import type { Metadata } from "next";
import { Suspense } from "react";
import { getRayons } from "@/lib/catalogue";
import { Resultats } from "./resultats";

export const metadata: Metadata = { title: "Recherche", robots: { index: false } };

export default async function Page() {
  const rayons = await getRayons();
  return (
    <div className="conteneur min-h-[60vh]">
      <Suspense fallback={<p className="py-10 text-doux">Recherche en cours…</p>}>
        <Resultats rayons={rayons.map((r) => r.nom)} />
      </Suspense>
    </div>
  );
}
