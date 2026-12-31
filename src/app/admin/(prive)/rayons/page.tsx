import type { Metadata } from "next";
import { exigerAdmin } from "@/lib/session";
import { lire } from "@/lib/supabase";
import { AjoutRayon, FicheRayon } from "./fiche-rayon";

export const metadata: Metadata = { title: "Rayons" };

export default async function Page() {
  const base = await exigerAdmin();
  type Ligne = { id: number; nom: string; description: string; sousRayons: string[]; produits: { count: number }[] };
  const lignes = await lire(
    base.from("rayons").select("id, nom, description, sousRayons:sous_rayons, produits(count)").order("position").order("id").overrideTypes<Ligne[], { merge: false }>(),
  );
  const liste = lignes.map(({ produits, ...r }) => ({ ...r, total: produits[0]?.count ?? 0 }));
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl">Rayons</h1>
      <p className="mt-1 text-doux">L’ordre ci-dessous est celui du menu du site.</p>
      <ul className="mt-5 divide-y divide-trait border-y border-trait">
        {liste.map((r, i) => <li key={r.id}><FicheRayon rayon={r} premier={i === 0} dernier={i === liste.length - 1} /></li>)}
      </ul>
      <AjoutRayon key={liste.length} />
    </div>
  );
}
