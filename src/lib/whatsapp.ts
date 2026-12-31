import { formaterPrix } from "./prix";

export type LigneCommande = { nom: string; marque: string; prix: number; quantite: number };

export type ResumeCommande = {
  reference: string | null;
  nom: string;
  telephone: string;
  mode: "livraison" | "retrait";
  ville?: string;
  adresse?: string;
  note?: string;
  /** Frais de livraison en centimes. null : à confirmer. */
  frais?: number | null;
  lignes: LigneCommande[];
};

/** Format attendu par wa.me : indicatif du pays, sans « + » ni zéro initial. */
export function normaliserTelephone(saisie: string): string {
  const chiffres = saisie.replace(/\D/g, "");
  if (chiffres.startsWith("00")) return chiffres.slice(2);
  if (chiffres.startsWith("0")) return `212${chiffres.slice(1)}`;
  return chiffres;
}

export function messageCommande(c: ResumeCommande): string {
  const total = c.lignes.reduce((somme, l) => somme + l.prix * l.quantite, 0) + (c.frais ?? 0);
  const frais = c.mode !== "livraison" ? [] : [`Livraison : ${c.frais == null ? "à confirmer" : c.frais === 0 ? "offerte" : formaterPrix(c.frais)}`];
  const lignes = [
    c.reference
      ? `Bonjour, je souhaite confirmer ma commande ${c.reference}.`
      : "Bonjour, je souhaite passer cette commande.",
    "",
    ...c.lignes.map(
      (l) => `${l.quantite} x ${l.marque} ${l.nom} : ${formaterPrix(l.prix * l.quantite)}`,
    ),
    "",
    ...frais,
    `Total : ${formaterPrix(total)}`,
    "",
    `Nom : ${c.nom}`,
    `Téléphone : ${c.telephone}`,
    c.mode === "livraison"
      ? `Adresse : ${[c.adresse, c.ville].filter(Boolean).join(", ")}`
      : "Retrait à la parapharmacie",
  ];
  if (c.note) lignes.push(`Remarque : ${c.note}`);
  return lignes.join("\n");
}

/** Vide si la parapharmacie n'a pas encore indiqué son numéro : le bouton n'est alors pas affiché. */
export function lienWhatsApp(telephone: string, message?: string): string {
  if (!normaliserTelephone(telephone)) return "";
  const base = `https://wa.me/${normaliserTelephone(telephone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
