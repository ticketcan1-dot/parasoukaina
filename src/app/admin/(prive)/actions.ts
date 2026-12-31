"use server";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ETIQUETTE } from "@/lib/catalogue";
import { STATUTS, type Statut } from "@/lib/commande";
import { lirePrix } from "@/lib/prix";
import { schemaPhoto, schemaProduit, type SaisieProduit } from "@/lib/produit-form";
import { lireSousRayons, renommages } from "@/lib/rayons";
import { slugifier } from "@/lib/recherche";
import type { Reglages } from "@/lib/reglages";
import { exigerAdmin } from "@/lib/session";
import { lire } from "@/lib/supabase";
import { normaliserTelephone } from "@/lib/whatsapp";
import { lireReglages } from "./donnees";
import { articlesDuProduit } from "./produits/donnees";

export type Reponse = { ok: true } | { ok: false; erreurs: Record<string, string> };
type Photo = { grande: string; vignette: string };

const refus = (champ: string, message: string): Reponse => ({ ok: false, erreurs: { [champ]: message } });

function erreursDe(erreur: z.ZodError): Reponse {
  const erreurs: Record<string, string> = {};
  for (const { path, message } of erreur.issues) erreurs[path.join(".").replace(/\.(grande|vignette)$/, "")] ??= message;
  return { ok: false, erreurs };
}

const entier = (v: unknown) => z.number().int().positive().parse(v);

async function faire(requete: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await requete;
  if (error) throw new Error(error.message);
}

const compter = async (requete: PromiseLike<{ count: number | null; error: { message: string } | null }>) => {
  const { count, error } = await requete;
  if (error) throw new Error(error.message);
  return count ?? 0;
};

// ---------- Commandes

export async function changerStatut(id: number, statut: Statut) {
  const base = await exigerAdmin();
  await faire(base.from("commandes").update({ statut: z.enum(STATUTS).parse(statut), vue: true }).eq("id", entier(id)));
  // Annuler ou rétablir une commande change le stock.
  updateTag(ETIQUETTE.catalogue);
  refresh();
}

const schemaSuivi = z.object({
  dateLivraison: z.union([z.literal("").transform(() => null), z.iso.date("Date invalide.")]),
  frais: z.string().trim(),
  noteInterne: z.string().trim().max(500, "500 caractères au maximum."),
});

export async function enregistrerSuivi(id: number, saisie: z.input<typeof schemaSuivi>): Promise<Reponse> {
  const base = await exigerAdmin();
  const lecture = schemaSuivi.safeParse(saisie);
  if (!lecture.success) return erreursDe(lecture.error);
  const { dateLivraison, noteInterne } = lecture.data;
  const frais = lecture.data.frais === "" ? null : lirePrix(lecture.data.frais);
  if (lecture.data.frais !== "" && frais === null) return refus("frais", "Montant invalide. Exemple : 25.");
  const { sous_total } = await lire(base.from("commandes").select("sous_total").eq("id", entier(id)).single<{ sous_total: number }>());
  await faire(
    base.from("commandes").update({ date_livraison: dateLivraison, note_interne: noteInterne, frais_livraison: frais, total: sous_total + (frais ?? 0), vue: true }).eq("id", id),
  );
  refresh();
  return { ok: true };
}

export async function supprimerCommande(id: number) {
  const base = await exigerAdmin();
  await faire(base.from("commandes").delete().eq("id", entier(id)));
  updateTag(ETIQUETTE.catalogue);
  refresh();
}

export async function marquerVues() {
  const base = await exigerAdmin();
  await faire(base.from("commandes").update({ vue: true }).eq("vue", false));
  refresh();
}

// ---------- Produits

/** Réglages rapides depuis la liste : prix, stock, visibilité. */
export async function reglerProduit(
  id: number,
  changement: { prix: string } | { disponible: boolean } | { stock: string } | { publie: boolean },
): Promise<Reponse> {
  const base = await exigerAdmin();
  let valeurs: { prix: number } | { disponible: boolean } | { stock: number } | { publie: boolean };
  if ("prix" in changement) {
    const prix = lirePrix(String(changement.prix));
    if (!prix) return refus("prix", "Prix invalide. Exemple : 179 ou 179,50.");
    valeurs = { prix };
  } else if ("stock" in changement) {
    if (!/^\d{1,5}$/.test(changement.stock)) return refus("stock", "Quantité invalide. Exemple : 12.");
    valeurs = { stock: Number(changement.stock) };
  } else if ("disponible" in changement) valeurs = { disponible: changement.disponible === true };
  else valeurs = { publie: changement.publie === true };
  await faire(base.from("produits").update({ ...valeurs, modifie_le: new Date().toISOString() }).eq("id", entier(id)));
  updateTag(ETIQUETTE.catalogue);
  return { ok: true };
}

/** Enregistre un produit et toutes ses tailles. `avant` : les articles que le formulaire avait chargés. */
export async function enregistrerProduit(avant: number[], saisie: SaisieProduit): Promise<Reponse> {
  const base = await exigerAdmin();
  const lecture = schemaProduit.safeParse(saisie);
  if (!lecture.success) return erreursDe(lecture.error);
  const { tailles, rayonId, sousRayon, ...commun } = lecture.data;
  const connus = z.array(z.number().int().positive()).max(100).parse(avant);

  const rayon = await lire(base.from("rayons").select("sous_rayons").eq("id", rayonId).maybeSingle<{ sous_rayons: string[] }>());
  if (!rayon) return refus("rayonId", "Choisissez un rayon.");
  if ((await articlesDuProduit(base, commun)).some((id) => !connus.includes(id))) {
    return refus("nom", "Un produit de cette marque porte déjà ce nom. Ouvrez-le pour lui ajouter une taille.");
  }
  type Ancien = { id: number; image_id: string | null };
  const anciens = connus.length === 0 ? [] : await lire(base.from("produits").select("id, image_id").in("id", connus).overrideTypes<Ancien[], { merge: false }>());
  if (tailles.some((t) => t.id !== null && !anciens.some((a) => a.id === t.id))) return refus("nom", "Ce produit a été modifié ou supprimé entre-temps. Rechargez la page.");

  const partage = { ...commun, rayon_id: rayonId, sous_rayon: sousRayon && rayon.sous_rayons.includes(sousRayon) ? sousRayon : null };
  const liberees: (string | null)[] = [];
  for (const { id, photo, ancienPrix, stock, ...taille } of tailles) {
    const imageId = photo ? await garderPhoto(base, photo) : photo;
    const ligne = {
      ...partage, ...taille, ancien_prix: ancienPrix,
      ...(stock !== undefined && { stock }),
      ...(imageId !== undefined && { image_id: imageId }),
    };
    if (id === null) {
      const slug = await adresseLibre(base, slugifier(`${commun.marque} ${commun.nom} ${taille.contenance}`) || "produit");
      await faire(base.from("produits").insert({ ...ligne, slug }));
    } else {
      // L'adresse de la fiche ne change pas : les liens déjà partagés restent valables.
      await faire(base.from("produits").update({ ...ligne, modifie_le: new Date().toISOString() }).eq("id", id));
      if (imageId !== undefined) liberees.push(anciens.find((a) => a.id === id)!.image_id);
    }
  }
  const retirees = anciens.filter((a) => !tailles.some((t) => t.id === a.id));
  if (retirees.length > 0) {
    await faire(base.from("produits").delete().in("id", retirees.map((r) => r.id)));
    liberees.push(...retirees.map((r) => r.image_id));
  }
  for (const image of new Set(liberees)) await retirerPhotoInutile(base, image);
  updateTag(ETIQUETTE.catalogue);
  redirect("/admin/produits");
}

/** Supprime un produit, toutes tailles comprises. */
export async function supprimerProduit(ids: number[]) {
  const base = await exigerAdmin();
  const supprimes = await lire(base.from("produits").delete().in("id", z.array(z.number().int().positive()).min(1).max(100).parse(ids)).select("image_id").overrideTypes<{ image_id: string | null }[], { merge: false }>());
  for (const image of new Set(supprimes.map((p) => p.image_id))) await retirerPhotoInutile(base, image);
  updateTag(ETIQUETTE.catalogue);
  redirect("/admin/produits");
}

async function adresseLibre(base: SupabaseClient, debut: string): Promise<string> {
  const lignes = await lire(base.from("produits").select("slug").like("slug", `${debut}%`).overrideTypes<{ slug: string }[], { merge: false }>());
  const pris = new Set(lignes.map((p) => p.slug));
  if (!pris.has(debut)) return debut;
  let n = 2;
  while (pris.has(`${debut}-${n}`)) n++;
  return `${debut}-${n}`;
}

async function garderPhoto(base: SupabaseClient, photo: Photo): Promise<string> {
  const [entete, grande] = photo.grande.split(",");
  const vignette = photo.vignette.split(",")[1];
  const id = createHash("sha256").update(grande).digest("hex").slice(0, 32);
  await faire(base.from("images").upsert({ id, type: entete.slice(5, entete.indexOf(";")), grande, vignette }, { onConflict: "id", ignoreDuplicates: true }));
  return id;
}

async function retirerPhotoInutile(base: SupabaseClient, id: string | null) {
  if (!id || (await lireReglages(base)).photoAccueil === id) return;
  const usages = await compter(base.from("produits").select("id", { count: "exact", head: true }).eq("image_id", id));
  if (usages === 0) await faire(base.from("images").delete().eq("id", id));
}

// ---------- Rayons

const schemaRayon = z.object({
  nom: z.string().trim().min(2, "Indiquez le nom du rayon.").max(40, "40 caractères au maximum."),
  description: z.string().trim().max(200, "200 caractères au maximum."),
  sousRayons: z.string().transform(lireSousRayons),
});

export async function enregistrerRayon(id: number | null, saisie: { nom: string; description: string; sousRayons: string }): Promise<Reponse> {
  const base = await exigerAdmin();
  const lecture = schemaRayon.safeParse(saisie);
  if (!lecture.success) return erreursDe(lecture.error);
  const { nom, description, sousRayons } = lecture.data;
  const valeurs = { nom, description, sous_rayons: sousRayons };
  if (id === null) {
    const slug = slugifier(nom);
    const existants = await lire(base.from("rayons").select("slug, position").overrideTypes<{ slug: string; position: number }[], { merge: false }>());
    if (!slug || existants.some((r) => r.slug === slug)) return refus("nom", "Un rayon porte déjà ce nom.");
    await faire(base.from("rayons").insert({ ...valeurs, slug, position: Math.max(0, ...existants.map((r) => r.position)) + 1 }));
  } else {
    const avant = await lire(base.from("rayons").select("sous_rayons").eq("id", entier(id)).maybeSingle<{ sous_rayons: string[] }>());
    if (!avant) return refus("nom", "Ce rayon a été supprimé entre-temps.");
    await faire(base.from("rayons").update(valeurs).eq("id", id));
    for (const [ancien, nouveau] of renommages(avant.sous_rayons, sousRayons)) {
      await faire(base.from("produits").update({ sous_rayon: nouveau }).eq("rayon_id", id).eq("sous_rayon", ancien));
    }
    for (const disparu of avant.sous_rayons.filter((s) => !sousRayons.includes(s))) {
      await faire(base.from("produits").update({ sous_rayon: null }).eq("rayon_id", id).eq("sous_rayon", disparu));
    }
  }
  updateTag(ETIQUETTE.catalogue);
  refresh();
  return { ok: true };
}

export async function deplacerRayon(id: number, sens: -1 | 1) {
  const base = await exigerAdmin();
  const liste = await lire(base.from("rayons").select("id").order("position").order("id").overrideTypes<{ id: number }[], { merge: false }>());
  const i = liste.findIndex((r) => r.id === id);
  const j = i + (sens === 1 ? 1 : -1);
  if (i < 0 || j < 0 || j >= liste.length) return;
  [liste[i], liste[j]] = [liste[j], liste[i]];
  await Promise.all(liste.map((r, position) => faire(base.from("rayons").update({ position }).eq("id", r.id))));
  updateTag(ETIQUETTE.catalogue);
  refresh();
}

export async function supprimerRayon(id: number): Promise<Reponse> {
  const base = await exigerAdmin();
  const reste = await compter(base.from("produits").select("id", { count: "exact", head: true }).eq("rayon_id", entier(id)));
  if (reste > 0) return refus("nom", `Ce rayon contient encore ${reste} produit${reste > 1 ? "s" : ""}. Déplacez-les d’abord.`);
  if ((await compter(base.from("rayons").select("id", { count: "exact", head: true }))) <= 1) return refus("nom", "Gardez au moins un rayon.");
  await faire(base.from("rayons").delete().eq("id", id));
  updateTag(ETIQUETTE.catalogue);
  refresh();
  return { ok: true };
}

// ---------- Réglages et accueil

const lien = z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Collez une adresse complète, qui commence par https://" })]);
const montant = z.string().trim().transform((v, ctx) => {
  if (v === "") return null;
  const centimes = lirePrix(v);
  if (centimes === null) {
    ctx.addIssue({ code: "custom", message: "Montant invalide. Exemple : 25." });
    return z.NEVER;
  }
  return centimes;
});
const schemaReglages = z.object({
  telephone: z.string().trim().max(25).refine((v) => v === "" || /^\d{9,15}$/.test(normaliserTelephone(v)), "Indiquez un numéro valide, par exemple 06 12 34 56 78."),
  adresse: z.string().trim().max(300),
  horaires: z.string().trim().max(500),
  lienMaps: lien,
  bandeau: z.string().transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean).join("\n")).pipe(z.string().max(400, "400 caractères au maximum.")),
  livraisonActive: z.boolean(),
  fraisLivraison: montant,
  livraisonGratuiteDes: montant,
  infoLivraison: z.string().trim().max(300),
  instagram: lien,
  facebook: lien,
  modeDemo: z.boolean(),
});
export type SaisieReglages = z.input<typeof schemaReglages>;

/** Ne remplace que les valeurs fournies : les pages Accueil et Réglages ne s'écrasent pas. */
async function completerReglages(base: SupabaseClient, valeurs: Partial<Reglages>) {
  await faire(base.from("reglages").upsert({ id: 1, valeurs: { ...(await lireReglages(base)), ...valeurs } }));
  updateTag(ETIQUETTE.reglages);
}

export async function enregistrerReglages(saisie: SaisieReglages): Promise<Reponse> {
  const base = await exigerAdmin();
  const lecture = schemaReglages.safeParse(saisie);
  if (!lecture.success) return erreursDe(lecture.error);
  await completerReglages(base, lecture.data);
  return { ok: true };
}

const schemaAccueil = z.object({
  titreAccueil: z.string().trim().min(3, "Indiquez un titre.").max(80, "80 caractères au maximum."),
  texteAccueil: z.string().trim().max(240, "240 caractères au maximum."),
  /** null : photo retirée. undefined : inchangée. */
  photo: schemaPhoto.nullish(),
});

export async function enregistrerAccueil(saisie: z.input<typeof schemaAccueil>): Promise<Reponse> {
  const base = await exigerAdmin();
  const lecture = schemaAccueil.safeParse(saisie);
  if (!lecture.success) return erreursDe(lecture.error);
  const { photo, ...textes } = lecture.data;
  const { photoAccueil: ancienne } = await lireReglages(base);
  const nouvelle = photo ? await garderPhoto(base, photo) : photo === null ? "" : ancienne;
  await completerReglages(base, { ...textes, photoAccueil: nouvelle });
  if (nouvelle !== ancienne) await retirerPhotoInutile(base, ancienne);
  return { ok: true };
}
