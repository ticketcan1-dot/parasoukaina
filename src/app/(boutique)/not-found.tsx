import Link from "next/link";

export default function Introuvable() {
  return (
    <div className="conteneur min-h-[50vh] py-16 lg:py-24">
      <h1 className="text-2xl lg:text-3xl">Cette page n’existe pas ou plus</h1>
      <p className="mt-3 max-w-[50ch]">Le produit a peut-être été retiré. Cherchez-le par son nom, ou parcourez les rayons.</p>
      <Link href="/produits" className="bouton mt-6">Voir tous les produits</Link>
    </div>
  );
}
