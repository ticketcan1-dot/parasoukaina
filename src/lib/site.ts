export const NOM_SITE = "Nabd El Atlas";
export const TITRE_SITE = "Pharmacie Nabd El Atlas";
export const NOM_ARABE = "صيدلية نبض الأطلس";
export const SLOGAN = "Votre santé, notre priorité";
export const DESCRIPTION_SITE =
  "Parapharmacie en ligne de la pharmacie Nabd El Atlas : soins du visage et du corps, solaires, cheveux, bébé et compléments. Livraison ou retrait, paiement à la réception.";

export const URL_SITE =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
