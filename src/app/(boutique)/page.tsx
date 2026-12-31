import Link from "next/link";
import { Etagere } from "@/components/etagere";
import { Panorama } from "@/components/panorama";
import { Visuel } from "@/components/visuel";
import { BESOINS } from "@/lib/besoins";
import { getMarques, getProduits, getRayons, getReglages } from "@/lib/catalogue";
import { TITRE_SITE, URL_SITE } from "@/lib/site";
import { normaliserTelephone } from "@/lib/whatsapp";

const ETAPES = [
  ["Choisissez", "Ajoutez vos produits au panier. Aucun compte n’est nécessaire."],
  ["Commandez", "Indiquez votre nom, votre numéro, et choisissez la livraison ou le retrait."],
  ["Recevez", "La parapharmacie vous appelle pour confirmer. Vous payez à la réception."],
];

export default async function Accueil() {
  const [vitrine, promotions, marques, reglages, rayons, tous] = await Promise.all([
    getProduits({ type: "vedettes", limite: 5 }),
    getProduits({ type: "promotions", limite: 8 }),
    getMarques(),
    getReglages(),
    getRayons(),
    getProduits({ type: "tout" }),
  ]);
  const telephone = normaliserTelephone(reglages.telephone);
  const donnees = {
    "@context": "https://schema.org",
    "@type": "HealthAndBeautyBusiness",
    name: TITRE_SITE,
    url: URL_SITE,
    ...(telephone && { telephone: `+${telephone}` }),
    ...(reglages.adresse && { address: reglages.adresse }),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }} />

      <section className="vitrine">
        <div className="bg-brume">
          <div className="conteneur relative z-10 pb-6 pt-9 lg:pb-10 lg:pt-14">
            <h1 className="max-w-[14ch] text-3xl font-extrabold lg:text-4xl">{reglages.titreAccueil}</h1>
            <p className="mt-4 max-w-[44ch]">{reglages.texteAccueil}</p>
            <Link href="/produits" className="bouton mt-5">Voir tous les produits</Link>
          </div>
        </div>
        <div className="scene">
          <Panorama />
          <div className="conteneur">
            <Etagere produits={vitrine} prioritaires={3} niveauTitre="h2" />
          </div>
        </div>
      </section>

      <section className="conteneur mt-16 lg:mt-20" aria-labelledby="titre-rayons">
        <h2 id="titre-rayons" className="text-2xl">Nos rayons</h2>
        <ul className="-mx-5 mt-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto overflow-y-hidden px-5 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-7 lg:gap-4 lg:px-0">
          {rayons.map((r) => {
            const produit = tous.find((p) => p.rayonSlug === r.slug);
            return (
              <li key={r.slug} className="w-32 shrink-0 snap-start lg:w-auto">
                <Link href={`/rayon/${r.slug}`} className="group block">
                  <span className="flex h-36 items-end justify-center border-b-8 border-tablette bg-brume pt-4 transition-colors group-hover:border-feuille">
                    {produit && <Visuel produit={produit} />}
                  </span>
                  <span className="mt-2 block text-sm font-bold text-vert underline-offset-4 group-hover:underline">{r.nom}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="conteneur mt-20" aria-labelledby="titre-besoins">
        <h2 id="titre-besoins" className="text-2xl">De quoi avez-vous besoin ?</h2>
        <ul className="mt-6 grid grid-cols-1 border-t border-trait sm:grid-cols-2 sm:gap-x-10">
          {BESOINS.map((b) => (
            <li key={b.slug} className="border-b border-trait">
              <Link href={`/besoin/${b.slug}`} className="group block py-4">
                <span className="block text-lg font-bold text-vert underline-offset-4 group-hover:underline">{b.nom}</span>
                <span className="block text-sm text-doux">{b.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {promotions.length > 0 && (
        <section className="conteneur mt-20" aria-labelledby="titre-promotions">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 id="titre-promotions" className="text-2xl">Promotions en cours</h2>
            <Link href="/promotions" className="lien inline-flex min-h-11 items-center">Toutes les promotions</Link>
          </div>
          <Etagere produits={promotions} />
        </section>
      )}

      <section className="mt-20 bg-brume py-14 lg:py-20" aria-labelledby="titre-commander">
        <div className="conteneur lg:grid lg:grid-cols-[1fr_2fr] lg:gap-16">
          <h2 id="titre-commander" className="text-2xl">Comment commander</h2>
          <ol className="mt-6 grid gap-8 sm:grid-cols-3 lg:mt-0">
            {ETAPES.map(([titre, texte], i) => (
              <li key={titre}>
                <p className="text-lg font-bold text-vert">{i + 1}. {titre}</p>
                <p className="mt-1 text-sm">{texte}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="conteneur mt-20" aria-labelledby="titre-marques">
        <h2 id="titre-marques" className="text-2xl">Nos marques</h2>
        <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-1">
          {marques.map((m) => (
            <li key={m.slug}>
              <Link href={`/marque/${m.slug}`} className="inline-flex min-h-11 items-center text-lg font-semibold underline-offset-4 hover:text-vert hover:underline">{m.nom}</Link>
            </li>
          ))}
        </ul>
      </section>

      {(reglages.adresse || reglages.horaires || reglages.photoAccueil) && (
        <section className="conteneur mt-20" aria-labelledby="titre-parapharmacie">
          <div className="grid items-center gap-x-14 gap-y-6 lg:grid-cols-2">
            {reglages.photoAccueil && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/images/${reglages.photoAccueil}/grande`} alt="La parapharmacie Nabd El Atlas" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            )}
            <div>
              <h2 id="titre-parapharmacie" className="text-2xl">Votre parapharmacie</h2>
              {reglages.adresse && <p className="mt-4 whitespace-pre-line">{reglages.adresse}</p>}
              {reglages.horaires && <p className="mt-4 whitespace-pre-line">{reglages.horaires}</p>}
              {reglages.lienMaps && <p className="mt-4"><a href={reglages.lienMaps} target="_blank" rel="noopener" className="lien">Voir l’itinéraire</a></p>}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
