import type { Metadata } from "next";
import { EntetePage } from "@/components/entete-page";
import { IconeWhatsApp } from "@/components/icones";
import { getReglages } from "@/lib/catalogue";
import { formaterPrix } from "@/lib/prix";
import { lienWhatsApp, normaliserTelephone } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact et commandes",
  description: "Joindre la parapharmacie Nabd El Atlas, commander, choisir la livraison ou le retrait.",
  alternates: { canonical: "/contact" },
};

export default async function Page() {
  const r = await getReglages();
  const whatsapp = lienWhatsApp(r.telephone);
  const frais = r.fraisLivraison === null ? "Les frais sont confirmés avec vous avant l’envoi." : `Les frais sont de ${formaterPrix(r.fraisLivraison)}${r.livraisonGratuiteDes ? `, offerts dès ${formaterPrix(r.livraisonGratuiteDes)} d’achat` : ""}.`;
  const questions = [
    ["Comment passer commande ?", "Ajoutez vos produits au panier, indiquez votre nom et votre numéro, puis validez. Aucun compte n’est nécessaire."],
    ["Quand ma commande est-elle confirmée ?", "La parapharmacie vous contacte au numéro indiqué pour confirmer les produits et le jour."],
    ["Comment payer ?", "Le site ne prend aucun paiement. Vous payez à la réception de votre commande."],
    ["Puis-je être livré ?", r.livraisonActive ? `Oui, choisissez « Livraison » dans le panier. ${frais} ${r.infoLivraison}` : "Les commandes sont à retirer à la parapharmacie."],
    ["Vendez-vous des médicaments sur le site ?", "Non. Le site propose uniquement de la parapharmacie. Pour un médicament ou une ordonnance, venez à la parapharmacie."],
  ];
  return (
    <div className="conteneur">
      <EntetePage titre="Contact et commandes" />
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.4fr]">
        <section className="self-start bg-brume p-6 max-sm:-mx-5 sm:p-8" aria-labelledby="titre-joindre">
          <h2 id="titre-joindre" className="text-xl">Nous joindre</h2>
          {whatsapp ? (
            <>
              <a href={whatsapp} target="_blank" rel="noopener" className="bouton mt-4 w-full">
                <IconeWhatsApp /> Écrire sur WhatsApp
              </a>
              <p className="mt-4">Téléphone : <a href={`tel:+${normaliserTelephone(r.telephone)}`} className="lien whitespace-nowrap">{r.telephone}</a></p>
            </>
          ) : (
            <p className="mt-3">Passez commande sur le site : la parapharmacie vous rappelle au numéro que vous indiquez.</p>
          )}
          {r.adresse && <><h3 className="mt-6 text-base">Adresse</h3><p className="whitespace-pre-line">{r.adresse}</p></>}
          {r.horaires && <><h3 className="mt-6 text-base">Horaires</h3><p className="whitespace-pre-line">{r.horaires}</p></>}
          {r.lienMaps && (
            <p className="mt-4">
              <a href={r.lienMaps} target="_blank" rel="noopener" className="lien">
                {r.adresse ? "Voir l’itinéraire sur Google" : "Voir l’adresse et les horaires sur Google"}
              </a>
            </p>
          )}
        </section>
        <section aria-labelledby="titre-questions">
          <h2 id="titre-questions" className="text-xl">Vos questions sur la commande</h2>
          <dl className="mt-4 divide-y divide-trait border-y border-trait">
            {questions.map(([question, reponse]) => (
              <div key={question} className="py-5">
                <dt className="font-bold text-vert">{question}</dt>
                <dd className="mt-1 max-w-[62ch]">{reponse}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
