import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntetePage } from "@/components/entete-page";
import { ListeFiltrable } from "@/components/liste-filtrable";
import { getProduits, getRayons } from "@/lib/catalogue";

type Props = PageProps<"/rayon/[slug]">;

export async function generateStaticParams() {
  return (await getRayons()).map(({ slug }) => ({ slug }));
}

async function trouver(params: Props["params"]) {
  const { slug } = await params;
  return (await getRayons()).find((r) => r.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const rayon = await trouver(params);
  return { title: rayon.nom, description: rayon.description, alternates: { canonical: `/rayon/${rayon.slug}` } };
}

export default async function Page({ params }: Props) {
  const rayon = await trouver(params);
  const produits = await getProduits({ type: "rayon", slug: rayon.slug });
  return (
    <div className="conteneur">
      <EntetePage titre={rayon.nom} description={rayon.description} />
      {produits.length > 0 ? (
        <ListeFiltrable produits={produits} onglets="sousRayon" ordreOnglets={rayon.sousRayons} />
      ) : (
        <p className="py-10">Ce rayon se remplit. Écrivez-nous sur WhatsApp pour demander un produit.</p>
      )}
    </div>
  );
}
