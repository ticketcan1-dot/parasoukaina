import type { Metadata } from "next";
import Link from "next/link";
import { exigerAdmin } from "@/lib/session";
import { lireTout } from "@/lib/supabase";
import { ListeProduits, type ProduitListe } from "./liste-produits";

export const metadata: Metadata = { title: "Produits" };

type Ligne = Omit<ProduitListe, "rayon"> & { rayons: { nom: string } };

export default async function Page() {
  const base = await exigerAdmin();
  const lignes = await lireTout<Ligne>((de, a) =>
    base.from("produits")
      .select("id, nom, marque, contenance, prix, ancienPrix:ancien_prix, disponible, stock, publie, forme, teinte, imageId:image_id, rayons!inner(nom)")
      .order("marque").order("nom").order("id").range(de, a).overrideTypes<Ligne[], { merge: false }>(),
  );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Produits</h1>
        <Link href="/admin/produits/nouveau" className="bouton">Ajouter un produit</Link>
      </div>
      <ListeProduits produits={lignes.map(({ rayons, ...p }) => ({ ...p, rayon: rayons.nom }))} />
    </>
  );
}
