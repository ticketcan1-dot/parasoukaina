/** Dessins disponibles quand un produit n'a pas encore de photo. */
export const FORMES = {
  tube: "Tube",
  pompe: "Flacon pompe",
  flacon: "Flacon",
  pot: "Pot",
  serum: "Flacon sérum",
  spray: "Spray",
  bille: "Bille",
  boite: "Boîte",
  pilulier: "Pilulier",
  dentifrice: "Dentifrice",
} as const;
export type Forme = keyof typeof FORMES;

export const TEINTES = {
  vert: { nom: "Vert", couleur: "#4f7d55" },
  bleu: { nom: "Bleu", couleur: "#46728f" },
  marine: { nom: "Marine", couleur: "#2c4660" },
  orange: { nom: "Orange", couleur: "#c27a43" },
  rose: { nom: "Rose", couleur: "#b56e7e" },
  sable: { nom: "Sable", couleur: "#b3935a" },
  gris: { nom: "Gris", couleur: "#7c8984" },
} as const;
export type Teinte = keyof typeof TEINTES;

export const estForme = (v: string): v is Forme => v in FORMES;
export const estTeinte = (v: string): v is Teinte => v in TEINTES;
