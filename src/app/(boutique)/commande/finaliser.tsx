"use client";

import Link from "next/link";
import { IconeWhatsApp } from "@/components/icones";
import { formaterPrix } from "@/lib/prix";
import { useDerniereCommande } from "./derniere-commande";

export function Finaliser() {
  const commande = useDerniereCommande();
  if (commande === undefined) return null;
  if (commande === null) {
    return (
      <>
        <h1 className="text-2xl lg:text-3xl">Aucune commande en cours</h1>
        <p className="mt-3">Ajoutez des produits à votre panier pour préparer une commande.</p>
        <Link href="/produits" className="bouton mt-6">Voir tous les produits</Link>
      </>
    );
  }
  const { reference, total, frais, mode, lien } = commande;
  const boutonWhatsApp = (
    <a href={lien} target="_blank" rel="noopener" className={`bouton mt-6 w-full sm:w-auto ${reference ? "bouton-clair" : ""}`}>
      <IconeWhatsApp /> {reference ? "Envoyer aussi sur WhatsApp" : "Envoyer sur WhatsApp"}
    </a>
  );
  // Sans référence, la commande n'a pas pu être enregistrée : elle doit partir par WhatsApp.
  if (!reference) {
    return (
      <div className="max-w-xl">
        <h1 className="text-2xl lg:text-3xl">Il reste une étape : envoyez votre commande</h1>
        <p className="mt-4">Le message est déjà écrit. Appuyez sur le bouton, puis sur « Envoyer » dans WhatsApp. La parapharmacie vous répond pour confirmer.</p>
        {boutonWhatsApp}
      </div>
    );
  }
  return (
    <div className="max-w-xl">
      <h1 className="text-2xl lg:text-3xl">Merci, votre commande est enregistrée</h1>
      <p lang="ar" dir="rtl" className="mt-2 text-left font-arabe text-lg font-bold text-vert">شكراً، تم تسجيل طلبكم</p>
      <p className="mt-4">La parapharmacie vous appelle pour confirmer les produits et le jour {mode === "livraison" ? "de la livraison" : "du retrait"}. Vous payez à la réception.</p>
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-y border-trait py-4">
        <dt className="text-doux">Référence</dt>
        <dd className="font-bold">{reference}</dd>
        {mode === "livraison" && (
          <>
            <dt className="text-doux">Livraison</dt>
            <dd className="font-bold">{frais === null ? "à confirmer" : frais === 0 ? "offerte" : formaterPrix(frais)}</dd>
          </>
        )}
        <dt className="text-doux">Total</dt>
        <dd className="font-bold">{formaterPrix(total)}</dd>
      </dl>
      {lien && boutonWhatsApp}
      <p className="mt-6"><Link href="/" className="lien">Revenir à l’accueil</Link></p>
    </div>
  );
}
