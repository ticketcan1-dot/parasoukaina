import { STATUTS_OUVERTS } from "@/lib/commande";
import { decaler, jourDe } from "@/lib/dates";
import { exigerAdmin } from "@/lib/session";
import { lire } from "@/lib/supabase";

export type AlertesAdmin = {
  nouvelles: { id: number; reference: string; nom: string; total: number; creeLe: string }[];
  livraisons: { id: number; reference: string; nom: string; ville: string; dateLivraison: string }[];
};

/** Interrogé toutes les 20 secondes par la cloche de l'espace de gestion. */
export async function GET() {
  const base = await exigerAdmin();
  const [nouvelles, livraisons] = await Promise.all([
    lire(base.from("commandes").select("id, reference, nom, total, creeLe:cree_le").eq("vue", false).order("cree_le", { ascending: false }).limit(20)),
    lire(
      base.from("commandes").select("id, reference, nom, ville, dateLivraison:date_livraison")
        .in("statut", STATUTS_OUVERTS).lte("date_livraison", decaler(jourDe(new Date()), 2)).order("date_livraison").limit(20),
    ),
  ]);
  return Response.json({ nouvelles, livraisons } as AlertesAdmin, { headers: { "Cache-Control": "no-store" } });
}
