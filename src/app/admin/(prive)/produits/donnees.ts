import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { lire, lireTout } from "@/lib/supabase";

export async function choixFormulaire(base: SupabaseClient) {
  const [rayons, marques] = await Promise.all([
    lire(base.from("rayons").select("id, nom, sousRayons:sous_rayons").order("position").order("id").overrideTypes<{ id: number; nom: string; sousRayons: string[] }[], { merge: false }>()),
    lireTout<{ marque: string }>((de, a) => base.from("produits").select("marque").order("marque").order("id").range(de, a)),
  ]);
  return { rayons, marques: [...new Set(marques.map((m) => m.marque))] };
}
