export type Reglages = {
  /** Numéro WhatsApp. Vide : les boutons WhatsApp n'apparaissent pas. */
  telephone: string;
  adresse: string;
  horaires: string;
  lienMaps: string;
  /** Bannière défilante : une ligne par message. */
  bandeau: string;
  livraisonActive: boolean;
  /** En centimes. null : les frais sont confirmés avec le client. */
  fraisLivraison: number | null;
  /** Montant, en centimes, à partir duquel la livraison est offerte. null : jamais. */
  livraisonGratuiteDes: number | null;
  infoLivraison: string;
  instagram: string;
  facebook: string;
  titreAccueil: string;
  texteAccueil: string;
  /** Photo de la parapharmacie affichée sur l'accueil (identifiant d'image, ou vide). */
  photoAccueil: string;
  /** Tant qu'il est actif, le site n'est pas proposé aux moteurs de recherche. */
  modeDemo: boolean;
};

export const REGLAGES_PAR_DEFAUT: Reglages = {
  telephone: "",
  adresse: "",
  horaires: "",
  lienMaps: "",
  bandeau: "Livraison ou retrait à la parapharmacie\nPaiement à la réception\nUne question ? Nous vous conseillons",
  livraisonActive: true,
  fraisLivraison: null,
  livraisonGratuiteDes: null,
  infoLivraison: "La parapharmacie vous appelle pour confirmer le jour de la livraison.",
  instagram: "",
  facebook: "",
  titreAccueil: "Votre santé, notre priorité.",
  texteAccueil: "Soins, solaires, bébé, compléments : choisissez vos produits, la parapharmacie prépare votre commande.",
  photoAccueil: "",
  modeDemo: true,
};

/** Frais de livraison pour un montant donné. null : à confirmer. */
export function fraisPour(r: Pick<Reglages, "fraisLivraison" | "livraisonGratuiteDes">, sousTotal: number): number | null {
  if (r.livraisonGratuiteDes !== null && sousTotal >= r.livraisonGratuiteDes) return 0;
  return r.fraisLivraison;
}
