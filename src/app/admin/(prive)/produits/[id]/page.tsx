import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { exigerAdmin } from "@/lib/session";
import { lire } from "@/lib/supabase";
import { parTaille } from "@/lib/tailles";
import { articlesDuProduit, choixFormulaire } from "../donnees";
import { FormulaireProduit, type ProduitModifiable, type TailleModifiable } from "../formulaire";

const COLONNES =
  "id, slug, nom, marque, rayonId:rayon_id, sousRayon:sous_rayon, besoins, publie, vedette, resume, description, utilisation, forme, teinte";

export const metadata: Metadata = { title: "Modifier un produit" };

export default async function Page({ params }: PageProps<"/admin/produits/[id]">) {
  const base = await exigerAdmin();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const [produit, choix] = await Promise.all([
    lire(base.from("produits").select(COLONNES).eq("id", id).maybeSingle<Omit<ProduitModifiable, "tailles">>()),
    choixFormulaire(base),
  ]);
  if (!produit) notFound();
  const tailles = (
    await lire(
      base.from("produits").select("id, contenance, prix, ancienPrix:ancien_prix, disponible, stock, imageId:image_id")
        .in("id", await articlesDuProduit(base, produit)).overrideTypes<TailleModifiable[], { merge: false }>(),
    )
  ).sort(parTaille);
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-2xl">{produit.nom}</h1>
        {produit.publie && <a href={`/produit/${produit.slug}`} target="_blank" className="lien">Voir la fiche sur le site</a>}
      </div>
      <FormulaireProduit key={produit.id} produit={{ ...produit, tailles }} {...choix} />
    </>
  );
}
