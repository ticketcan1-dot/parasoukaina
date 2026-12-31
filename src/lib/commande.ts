import { z } from "zod";

export const QUANTITE_MAX = 20;
/** À partir de cette quantité, le gérant est prévenu et le client voit ce qu'il reste. */
export const STOCK_BAS = 5;

const texte = (max: number) => z.string().trim().max(max, `${max} caractères au maximum.`);

export const schemaCommande = z
  .object({
    nom: texte(80).min(2, "Indiquez votre nom."),
    telephone: texte(25).refine((v) => /^(0[5-7]\d{8}|(00|\+)?[1-9]\d{8,14})$/.test(v.replace(/[\s.\-()]/g, "")), {
      message: "Indiquez un numéro valide, par exemple 06 12 34 56 78.",
    }),
    mode: z.enum(["livraison", "retrait"]),
    ville: texte(60).default(""),
    adresse: texte(200).default(""),
    note: texte(400).default(""),
    lignes: z
      .array(z.object({ id: z.number().int().positive(), quantite: z.number().int().min(1).max(QUANTITE_MAX) }))
      .min(1, "Votre panier est vide.")
      .max(60),
  })
  .superRefine((c, ctx) => {
    if (c.mode !== "livraison") return;
    if (!c.ville) ctx.addIssue({ code: "custom", path: ["ville"], message: "Indiquez votre ville." });
    if (!c.adresse) ctx.addIssue({ code: "custom", path: ["adresse"], message: "Indiquez votre adresse." });
  });

export type DemandeCommande = z.input<typeof schemaCommande>;

export const STATUTS = ["nouvelle", "confirmee", "reportee", "expediee", "terminee", "annulee"] as const;
export type Statut = (typeof STATUTS)[number];
export const LIBELLES_STATUT: Record<Statut, string> = {
  nouvelle: "À confirmer",
  confirmee: "Confirmée",
  reportee: "Reportée",
  expediee: "En livraison",
  terminee: "Remise au client",
  annulee: "Annulée",
};
/** Commandes encore à préparer ou à remettre. */
export const STATUTS_OUVERTS: Statut[] = ["nouvelle", "confirmee", "reportee", "expediee"];

export type LigneEnregistree = { id: number; nom: string; marque: string; contenance: string; prix: number; quantite: number };

export type Commande = {
  id: number;
  reference: string;
  nom: string;
  telephone: string;
  mode: "livraison" | "retrait";
  ville: string;
  adresse: string;
  note: string;
  lignes: LigneEnregistree[];
  sousTotal: number;
  frais: number | null;
  total: number;
  statut: Statut;
  dateLivraison: string | null;
  noteInterne: string;
  vue: boolean;
  creeLe: string;
};

export function totalCommande(lignes: { prix: number; quantite: number }[]): number {
  return lignes.reduce((somme, l) => somme + l.prix * l.quantite, 0);
}
