import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bandeau } from "@/components/bandeau";
import { IconeWhatsApp } from "@/components/icones";
import { Marque } from "@/components/marque";
import { MenuMobile, NavigationBureau, type LienNav } from "@/components/navigation";
import { DegradesPackshot } from "@/components/packshot";
import { BoutonPanier } from "@/components/panier/boutons";
import { PanneauPanier } from "@/components/panier/panneau";
import { Recherche } from "@/components/recherche";
import { BESOINS } from "@/lib/besoins";
import { getProduits, getRayons, getReglages } from "@/lib/catalogue";
import type { Reglages } from "@/lib/reglages";
import { NOM_ARABE, SLOGAN, TITRE_SITE } from "@/lib/site";
import { lienWhatsApp } from "@/lib/whatsapp";

/** Toute la boutique est servie en pages statiques, rafraîchies quand le catalogue change. */
export const ensureStatic = "navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { modeDemo } = await getReglages();
  return modeDemo ? { robots: { index: false, follow: false } } : {};
}

export default async function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  const [rayons, reglages, promotions] = await Promise.all([getRayons(), getReglages(), getProduits({ type: "promotions" })]);
  const liensRayons: LienNav[] = rayons.map((r) => ({ href: `/rayon/${r.slug}`, nom: r.nom }));
  const liens = [...liensRayons, { href: "/promotions", nom: "Promotions" }, { href: "/marques", nom: "Marques" }];
  const whatsapp = lienWhatsApp(reglages.telephone);
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">
        Aller au contenu
      </a>
      <DegradesPackshot />
      <Bandeau messages={reglages.bandeau.split("\n")} promotions={promotions} />
      <header className="sticky top-0 z-20 border-b border-trait bg-white">
        <div className="conteneur flex items-center gap-x-2 py-2.5 lg:gap-x-10 lg:py-3">
          <MenuMobile liens={liens} lienWhatsApp={whatsapp} />
          <Link href="/" className="mr-auto shrink-0 lg:mr-0">
            <Marque />
          </Link>
          <Recherche className="hidden w-full lg:mx-auto lg:block lg:max-w-xl" />
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-lg px-2 font-bold text-vert hover:bg-brume sm:px-3">
              <IconeWhatsApp className="size-6" />
              <span className="sr-only sm:not-sr-only">WhatsApp</span>
            </a>
          )}
          <BoutonPanier />
        </div>
        <NavigationBureau liens={liens} />
      </header>
      {/* Sur téléphone, la recherche défile avec la page pour laisser la place aux produits. */}
      <div className="border-b border-trait bg-white px-5 py-2.5 lg:hidden">
        <Recherche className="z-10" />
      </div>
      <main id="contenu" className="grow">{children}</main>
      <PiedDePage rayons={liensRayons} reglages={reglages} whatsapp={whatsapp} />
      <PanneauPanier />
    </>
  );
}

function PiedDePage({ rayons, reglages, whatsapp }: { rayons: LienNav[]; reglages: Reglages; whatsapp: string }) {
  const reseaux = [
    { nom: "Instagram", href: reglages.instagram },
    { nom: "Facebook", href: reglages.facebook },
  ].filter((r) => r.href);
  const liste = "mt-3 space-y-0.5 text-sm";
  const lien = "inline-flex min-h-9 items-center hover:underline hover:underline-offset-4";
  return (
    <footer className="mt-20 bg-brume">
      <div className="conteneur grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <Image src="/logo-complet.webp" alt={`${TITRE_SITE}. ${SLOGAN}.`} width={720} height={720} unoptimized loading="lazy" className="size-44" />
          <p lang="ar" dir="rtl" className="mt-4 text-left font-arabe text-lg font-bold text-vert">{NOM_ARABE}</p>
        </div>
        <nav aria-labelledby="pied-rayons">
          <h2 id="pied-rayons" className="text-base">Rayons</h2>
          <ul className={liste}>
            {rayons.map((r) => (
              <li key={r.href}><Link href={r.href} className={lien}>{r.nom}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="pied-besoins">
          <h2 id="pied-besoins" className="text-base">Besoins</h2>
          <ul className={liste}>
            {BESOINS.map((b) => (
              <li key={b.slug}><Link href={`/besoin/${b.slug}`} className={lien}>{b.nom}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="col-span-2 sm:col-span-1">
          <h2 className="text-base">La parapharmacie</h2>
          <ul className={liste}>
            {whatsapp && <li><a href={whatsapp} target="_blank" rel="noopener" className={lien}>WhatsApp : {reglages.telephone}</a></li>}
            {reglages.adresse && <li className="whitespace-pre-line py-1.5">{reglages.adresse}</li>}
            {reglages.horaires && <li className="whitespace-pre-line py-1.5">{reglages.horaires}</li>}
            {reglages.lienMaps && <li><a href={reglages.lienMaps} target="_blank" rel="noopener" className={lien}>Nous trouver sur Google</a></li>}
            {reseaux.map((r) => (
              <li key={r.nom}><a href={r.href} target="_blank" rel="noopener" className={lien}>{r.nom}</a></li>
            ))}
            <li><Link href="/contact" className={lien}>Contact et commandes</Link></li>
            <li><Link href="/confidentialite" className={lien}>Vos données personnelles</Link></li>
          </ul>
        </div>
      </div>
      {reglages.modeDemo && (
        <p className="conteneur border-t border-tablette py-4 text-xs text-doux">
          Site en préparation : les produits, les prix et les disponibilités affichés sont donnés à titre d’exemple.
        </p>
      )}
    </footer>
  );
}
