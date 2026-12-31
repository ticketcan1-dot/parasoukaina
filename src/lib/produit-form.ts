import { z } from "zod";
import { BESOINS } from "./besoins";
import { estForme, estTeinte } from "./packshot";
import { lirePrix } from "./prix";
import { slugifier } from "./recherche";

const texte = (max: number) => z.string().trim().max(max, `${max} caractères au maximum.`);
const prix = z.string().transform((v, ctx) => {
  const centimes = lirePrix(v);
  if (centimes === null || centimes === 0) {
    ctx.addIssue({ code: "custom", message: "Indiquez un prix, par exemple 179 ou 179,50." });
    return z.NEVER;
  }
  return centimes;
});

const photo = z
  .string()
  .max(1_400_000, "Cette photo est trop lourde.")
  .regex(/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/, "Ce fichier n’est pas une image lisible.");

export const schemaPhoto = z.object({ grande: photo, vignette: photo });

const schemaTaille = z
  .object({
    /** null : taille à ajouter. */
    id: z.number().int().positive().nullable(),
    contenance: texte(40),
    prix,
    ancienPrix: z.union([z.literal("").transform(() => null), prix]),
    disponible: z.boolean(),
    /** Vide : quantité non suivie. Absente : inchangée, pour ne pas effacer une vente faite entre-temps. */
    stock: z.string().trim().regex(/^\d{0,5}$/, "Indiquez un nombre, par exemple 12.").transform((v) => (v === "" ? null : Number(v))).optional(),
    /** null : photo retirée. undefined : inchangée. */
    photo: schemaPhoto.nullish(),
  })
  .superRefine((t, ctx) => {
    if (t.ancienPrix !== null && t.ancienPrix <= t.prix) {
      ctx.addIssue({ code: "custom", path: ["ancienPrix"], message: "L’ancien prix doit être plus élevé que le prix actuel." });
    }
  });

export const TAILLES_MAX = 12;

export const schemaProduit = z.object({
  nom: texte(120).min(2, "Indiquez le nom du produit."),
  marque: texte(60).min(1, "Indiquez la marque."),
  rayonId: z.coerce.number().int().positive("Choisissez un rayon."),
  sousRayon: texte(60).transform((v) => v || null),
  besoins: z.array(z.string()).transform((v) => v.filter((s) => BESOINS.some((b) => b.slug === s))),
  publie: z.boolean(),
  vedette: z.boolean(),
  resume: texte(200),
  description: texte(3000),
  utilisation: texte(2000),
  forme: z.string().refine(estForme),
  teinte: z.string().refine(estTeinte),
  tailles: z.array(schemaTaille).min(1).max(TAILLES_MAX).superRefine((tailles, ctx) => {
    if (tailles.length < 2) return;
    const vues = new Set<string>();
    tailles.forEach((t, i) => {
      const cle = slugifier(t.contenance);
      if (!cle) ctx.addIssue({ code: "custom", path: [i, "contenance"], message: "Indiquez la taille, par exemple 200 ml." });
      else if (vues.has(cle)) ctx.addIssue({ code: "custom", path: [i, "contenance"], message: "Cette taille existe déjà." });
      vues.add(cle);
    });
  }),
});

export type SaisieProduit = z.input<typeof schemaProduit>;
