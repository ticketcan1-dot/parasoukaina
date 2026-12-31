import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Commande } from "@/lib/commande";
import { REGLAGES_PAR_DEFAUT, type Reglages } from "@/lib/reglages";
import { lire } from "@/lib/supabase";

/** Réglages lus directement dans la base, sans passer par le cache de la boutique. */
export async function lireReglages(base: SupabaseClient): Promise<Reglages> {
  const ligne = await lire(base.from("reglages").select("valeurs").eq("id", 1).maybeSingle<{ valeurs: Partial<Reglages> }>());
  return { ...REGLAGES_PAR_DEFAUT, ...ligne?.valeurs };
}

export const COLONNES_COMMANDE =
  "id, reference, nom, telephone, mode, ville, adresse, note, lignes, sousTotal:sous_total, frais:frais_livraison, total, statut, dateLivraison:date_livraison, noteInterne:note_interne, vue, creeLe:cree_le";

export const enCommandes = (requete: PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }>) => lire(requete) as Promise<Commande[]>;
