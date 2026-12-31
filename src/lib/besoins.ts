export const BESOINS = [
  { slug: "peau-seche", nom: "Peau sèche", description: "Baumes et crèmes qui nourrissent et limitent les tiraillements." },
  { slug: "imperfections", nom: "Imperfections", description: "Nettoyants et soins pour les peaux grasses ou à tendance acnéique." },
  { slug: "peau-sensible", nom: "Peau sensible", description: "Formules courtes et apaisantes pour les peaux qui réagissent." },
  { slug: "taches", nom: "Taches et éclat", description: "Soins ciblés pour un teint plus uniforme." },
  { slug: "rides", nom: "Rides et fermeté", description: "Sérums et crèmes pour repulper et lisser." },
  { slug: "soleil", nom: "Protection solaire", description: "SPF 50 pour le visage, le corps et les enfants." },
  { slug: "cheveux", nom: "Chute et pellicules", description: "Shampoings et compléments pour le cuir chevelu." },
  { slug: "bebe", nom: "Soins de bébé", description: "L'essentiel du bain et du change." },
] as const;

export type SlugBesoin = (typeof BESOINS)[number]["slug"];
