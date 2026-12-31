import type { Metadata } from "next";
import { EntetePage } from "@/components/entete-page";
import { getReglages } from "@/lib/catalogue";
import { lienWhatsApp } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Vos données personnelles", alternates: { canonical: "/confidentialite" } };

export default async function Page() {
  const { telephone } = await getReglages();
  return (
    <div className="conteneur">
      <EntetePage titre="Vos données personnelles" />
      <div className="max-w-[65ch] space-y-8 [&_h2]:mb-2 [&_h2]:text-lg">
        <section>
          <h2>Ce que nous enregistrons</h2>
          <p>Quand vous passez commande : votre nom, votre téléphone, votre adresse si vous demandez une livraison, votre remarque et la liste des produits. Pour éviter les abus, une empreinte de votre connexion est gardée un jour.</p>
        </section>
        <section>
          <h2>À quoi cela sert</h2>
          <p>À préparer votre commande et à vous joindre à son sujet. Ces informations ne sont ni vendues, ni utilisées pour de la publicité.</p>
        </section>
        <section>
          <h2>Votre panier</h2>
          <p>Le panier est gardé sur votre appareil. Le site n’utilise pas de cookie publicitaire ni d’outil de suivi.</p>
        </section>
        <section>
          <h2>WhatsApp</h2>
          <p>Si vous choisissez de nous écrire sur WhatsApp, vous utilisez un service de Meta soumis à ses propres conditions. Le message ne part que lorsque vous appuyez sur « Envoyer ».</p>
        </section>
        <section>
          <h2>Consulter, corriger ou supprimer</h2>
          {telephone ? (
            <p>
              Écrivez-nous au <a href={lienWhatsApp(telephone, "Bonjour, je souhaite exercer mes droits sur mes données personnelles.")} target="_blank" rel="noopener" className="lien whitespace-nowrap">{telephone}</a> pour consulter, corriger ou faire supprimer vos informations.
            </p>
          ) : (
            <p>Adressez-vous à la parapharmacie pour consulter, corriger ou faire supprimer vos informations.</p>
          )}
        </section>
      </div>
    </div>
  );
}
