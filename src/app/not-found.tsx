import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page introuvable", robots: { index: false } };

export default function Introuvable() {
  return (
    <main className="conteneur grow py-16 lg:py-24">
      <h1 className="text-2xl lg:text-3xl">Cette page n’existe pas ou plus</h1>
      <p className="mt-3">L’adresse est peut-être incomplète.</p>
      <Link href="/" className="bouton mt-6">Revenir à l’accueil</Link>
    </main>
  );
}
