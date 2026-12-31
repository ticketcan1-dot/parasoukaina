import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntetePage } from "@/components/entete-page";
import { ListeFiltrable } from "@/components/liste-filtrable";
import { BESOINS } from "@/lib/besoins";
import { getProduits, getRayons } from "@/lib/catalogue";

type Props = PageProps<"/besoin/[slug]">;

export function generateStaticParams() {
  return BESOINS.map(({ slug }) => ({ slug }));
}

async function trouver(params: Props["params"]) {
  const { slug } = await params;
  return BESOINS.find((b) => b.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const besoin = await trouver(params);
  return { title: besoin.nom, description: besoin.description, alternates: { canonical: `/besoin/${besoin.slug}` } };
}

export default async function Page({ params }: Props) {
  const besoin = await trouver(params);
  const [produits, rayons] = await Promise.all([getProduits({ type: "besoin", slug: besoin.slug }), getRayons()]);
  return (
    <div className="conteneur">
      <EntetePage titre={besoin.nom} description={besoin.description} />
      {produits.length > 0 ? (
        <ListeFiltrable produits={produits} onglets="rayon" ordreOnglets={rayons.map((r) => r.nom)} />
      ) : (
        <p className="py-10">Aucun produit pour ce besoin pour le moment. Écrivez-nous sur WhatsApp pour un conseil.</p>
      )}
    </div>
  );
}
