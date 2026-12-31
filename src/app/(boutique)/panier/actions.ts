"use server";

import { createHash } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { ETIQUETTE, getReglages } from "@/lib/catalogue";
import { schemaCommande, type DemandeCommande, type LigneEnregistree } from "@/lib/commande";
import { baseConfiguree, clientPublic } from "@/lib/supabase";
import { lienWhatsApp, messageCommande } from "@/lib/whatsapp";

export type ResultatCommande =
  | { ok: true; reference: string; lien: string; total: number; frais: number | null }
  | { ok: false; erreurs: Record<string, string> }
  | { ok: false; manque: { id: number; reste: number }[] };

type ReponseBase =
  | { ok: true; reference: string; lignes: LigneEnregistree[]; sousTotal: number; frais: number | null; total: number }
  | { ok: false; erreurs: Record<string, string> }
  | { ok: false; manque: { id: number; reste: number }[] };

/** Empreinte de l'adresse IP : l'adresse elle-même n'est jamais enregistrée. */
async function visiteur(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip");
  return ip ? createHash("sha256").update(`nabd-el-atlas:${ip}`).digest("hex").slice(0, 32) : "";
}

export async function passerCommande(demande: DemandeCommande): Promise<ResultatCommande> {
  const lecture = schemaCommande.safeParse(demande);
  if (!lecture.success) {
    const erreurs: Record<string, string> = {};
    for (const { path, message } of lecture.error.issues) erreurs[String(path[0] ?? "lignes")] ??= message;
    return { ok: false, erreurs };
  }
  if (!baseConfiguree) throw new Error("La base de données n’est pas configurée.");
  const { lignes, ...client } = lecture.data;
  // Prix, stock et frais sont relus par la base (supabase/structure.sql) : le navigateur n'envoie que des quantités.
  const { data, error } = await clientPublic().rpc("passer_commande", { client, articles: lignes, visiteur: await visiteur() });
  if (error) throw new Error(`Commande non enregistrée : ${error.message}`);
  const reponse = data as ReponseBase;
  // Le stock a pu changer : la boutique affiche tout de suite les bonnes quantités.
  if (reponse.ok || "manque" in reponse) updateTag(ETIQUETTE.catalogue);
  if (!reponse.ok) return reponse;

  const { reference, total, frais } = reponse;
  const message = messageCommande({ reference, ...client, frais, lignes: reponse.lignes.map((l) => ({ ...l, nom: `${l.nom} ${l.contenance}`.trim() })) });
  return { ok: true, reference, total, frais, lien: lienWhatsApp((await getReglages()).telephone, message) };
}
