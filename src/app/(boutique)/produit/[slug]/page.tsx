import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilAriane } from "@/components/entete-page";
import { Etagere } from "@/components/etagere";
import { IconeWhatsApp } from "@/components/icones";
import { AjoutProduit } from "@/components/panier/boutons";
import { Prix } from "@/components/prix";
import { Visuel } from "@/components/visuel";
import { getProduit, getProduitsProches, getReglages, getSlugsProduits } from "@/lib/catalogue";
import { STOCK_BAS } from "@/lib/commande";
import { formaterPrix } from "@/lib/prix";
import { slugifier } from "@/lib/recherche";
import { URL_SITE } from "@/lib/site";
import { lienWhatsApp } from "@/lib/whatsapp";

type Props = PageProps<"/produit/[slug]">;

export async function generateStaticParams() {
  // Au-delà, les fiches sont fabriquées à la première visite puis gardées en cache.
  const slugs = (await getSlugsProduits()).slice(0, 200).map(({ slug }) => ({ slug }));
  return slugs.length > 0 ? slugs : [{ slug: "aucun" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const produit = (await getProduit(slug)) ?? notFound();
  const titre = `${produit.marque} ${produit.nom} ${produit.contenance}`.trim();
  return {
    title: titre,
    description: produit.resume,
    alternates: { canonical: `/produit/${slug}` },
    ...(produit.imageId && { openGraph: { title: titre, images: [`/images/${produit.imageId}/grande`] } }),
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const produit = (await getProduit(slug)) ?? notFound();
  const [proches, reglages] = await Promise.all([
    getProduitsProches(produit),
    getReglages(),
  ]);
  const frais = reglages.fraisLivraison ? ` à ${formaterPrix(reglages.fraisLivraison)}${reglages.livraisonGratuiteDes ? `, offerte dès ${formaterPrix(reglages.livraisonGratuiteDes)}` : ""}` : "";
  const nomComplet = `${produit.marque} ${produit.nom}`;
  const question = lienWhatsApp(
    reglages.telephone,
    produit.disponible
      ? `Bonjour, j’ai une question sur ce produit : ${nomComplet} (${produit.contenance}).`
      : `Bonjour, pouvez-vous me prévenir quand ce produit sera disponible ? ${nomComplet} (${produit.contenance}).`,
  );
  const donnees = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${nomComplet} ${produit.contenance}`.trim(),
    description: produit.resume,
    brand: { "@type": "Brand", name: produit.marque },
    ...(produit.imageId && { image: `${URL_SITE}/images/${produit.imageId}/grande` }),
    offers: {
      "@type": "Offer",
      price: (produit.prix / 100).toFixed(2),
      priceCurrency: "MAD",
      availability: `https://schema.org/${produit.disponible ? "InStock" : "OutOfStock"}`,
      url: `${URL_SITE}/produit/${slug}`,
    },
  };

  return (
    <div className="conteneur">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }} />
      <div className="pt-6">
        <FilAriane parents={[{ href: `/rayon/${produit.rayonSlug}`, nom: produit.rayon }]} />
      </div>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
        <div>
          <div className={`flex h-80 items-end justify-center border-b-[0.875rem] border-tablette bg-brume pt-8 sm:h-[30rem] ${produit.disponible ? "" : "opacity-60"}`}>
            <Visuel produit={produit} taille="grande" prioritaire />
          </div>
          {!produit.imageId && <p className="mt-2 text-xs text-doux">Dessin d’illustration. L’emballage réel peut différer.</p>}
        </div>
        <div className="lg:pt-6">
          <Link href={`/marque/${slugifier(produit.marque)}`} className="font-bold text-doux underline-offset-4 hover:underline">{produit.marque}</Link>
          <h1 className="mt-1 text-2xl">{produit.nom}</h1>
          {produit.tailles.length === 0 && <p className="mt-1 text-doux">{produit.contenance}</p>}
          <p className="mt-4 max-w-[52ch]">{produit.resume}</p>
          {produit.tailles.length > 0 && (
            <nav aria-labelledby="titre-tailles" className="mt-6">
              <h2 id="titre-tailles" className="text-sm font-bold">Taille : <span className="font-normal">{produit.contenance}</span></h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {produit.tailles.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/produit/${t.slug}`}
                      replace
                      scroll={false}
                      aria-current={t.id === produit.id ? "true" : undefined}
                      className={`block min-h-11 rounded-lg border px-4 py-2 text-sm leading-tight ${t.id === produit.id ? "border-vert bg-brume outline outline-vert" : "border-[#9fb1a2] hover:border-vert"}`}
                    >
                      <span className={`block font-bold ${t.disponible ? "" : "text-doux line-through"}`}>{t.contenance}</span>
                      <span className="block text-xs text-doux">{t.disponible ? formaterPrix(t.prix) : "Épuisé"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="mt-6"><Prix prix={produit.prix} ancienPrix={produit.ancienPrix} grand /></div>
          <div className="mt-5 max-w-md">
            {produit.disponible ? (
              <>
                {produit.stock !== null && produit.stock <= STOCK_BAS && <p className="mb-3 text-sm font-bold text-or">Plus que {produit.stock} en stock</p>}
                <AjoutProduit key={produit.id} id={produit.id} nom={produit.nom} max={produit.stock} />
              </>
            ) : (
              <p className="rounded-lg bg-brume p-4 font-bold">Ce produit est épuisé pour le moment.</p>
            )}
            {question && (
              <a href={question} target="_blank" rel="noopener" className="bouton bouton-clair mt-3 w-full">
                <IconeWhatsApp /> {produit.disponible ? "Demander un conseil" : "Être prévenu du retour"}
              </a>
            )}
            <p className="mt-4 text-sm text-doux">
              {reglages.livraisonActive ? `Livraison${frais} ou retrait à la parapharmacie. Paiement à la réception.` : "Retrait à la parapharmacie, paiement sur place."}
            </p>
          </div>
          {produit.description && (
            <section className="mt-9 border-t border-trait pt-6">
              <h2 className="text-lg">Description</h2>
              <p className="mt-2 max-w-[62ch] whitespace-pre-line">{produit.description}</p>
            </section>
          )}
          {produit.utilisation && (
            <section className="mt-6 border-t border-trait pt-6">
              <h2 className="text-lg">Conseils d’utilisation</h2>
              <p className="mt-2 max-w-[62ch] whitespace-pre-line">{produit.utilisation}</p>
            </section>
          )}
        </div>
      </div>
      {proches.length > 0 && (
        <section className="mt-20" aria-labelledby="titre-proches">
          <h2 id="titre-proches" className="mb-2 text-xl">Dans le même rayon</h2>
          <Etagere produits={proches} />
        </section>
      )}
    </div>
  );
}
