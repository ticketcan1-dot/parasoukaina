import { z } from "zod";
import { BESOINS } from "./besoins";
import { estForme, estTeinte } from "./packshot";
import { lirePrix } from "./prix";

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

export const schemaProduit = z
  .object({
    nom: texte(120).min(2, "Indiquez le nom du produit."),
    marque: texte(60).min(1, "Indiquez la marque."),
    contenance: texte(40),
    rayonId: z.coerce.number().int().positive("Choisissez un rayon."),
    sousRayon: texte(60).transform((v) => v || null),
    besoins: z.array(z.string()).transform((v) => v.filter((s) => BESOINS.some((b) => b.slug === s))),
    prix,
    ancienPrix: z.union([z.literal("").transform(() => null), prix]),
    disponible: z.boolean(),
    /** Vide : quantité non suivie. */
    stock: z.string().trim().regex(/^\d{0,5}$/, "Indiquez un nombre, par exemple 12.").transform((v) => (v === "" ? null : Number(v))),
    publie: z.boolean(),
    vedette: z.boolean(),
    resume: texte(200),
    description: texte(3000),
    utilisation: texte(2000),
    forme: z.string().refine(estForme),
    teinte: z.string().refine(estTeinte),
    /** null : photo retirée. undefined : inchangée. */
    photo: schemaPhoto.nullish(),
  })
  .superRefine((p, ctx) => {
    if (p.ancienPrix !== null && p.ancienPrix <= p.prix) {
      ctx.addIssue({ code: "custom", path: ["ancienPrix"], message: "L’ancien prix doit être plus élevé que le prix actuel." });
    }
  });

export type SaisieProduit = z.input<typeof schemaProduit>;
