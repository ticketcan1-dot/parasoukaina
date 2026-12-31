import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntetePage } from "@/components/entete-page";
import { ListeFiltrable } from "@/components/liste-filtrable";
import { getMarques, getProduitsMarque } from "@/lib/catalogue";

type Props = PageProps<"/marque/[slug]">;

export async function generateStaticParams() {
  const marques = await getMarques();
  return marques.length > 0 ? marques.map(({ slug }) => ({ slug })) : [{ slug: "aucune" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const marque = (await getProduitsMarque(slug)) ?? notFound();
  return { title: marque.nom, description: `Les produits ${marque.nom} chez Nabd El Atlas.`, alternates: { canonical: `/marque/${slug}` } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const marque = (await getProduitsMarque(slug)) ?? notFound();
  return (
    <div className="conteneur">
      <EntetePage titre={marque.nom} parents={[{ href: "/marques", nom: "Marques" }]} />
      <ListeFiltrable produits={marque.produits} onglets="rayon" filtreMarque={false} />
    </div>
  );
}
