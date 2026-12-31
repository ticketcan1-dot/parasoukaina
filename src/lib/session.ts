import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { baseConfiguree, clientSession } from "./supabase";

const lireAdmin = cache(async () => {
  if (!baseConfiguree) return null;
  const base = await clientSession();
  const { data } = await base.auth.getClaims();
  return data?.claims.app_metadata?.role === "admin" ? base : null;
});

/**
 * À appeler en premier dans chaque page et chaque action du backoffice.
 * Renvoie le client Supabase de l'administrateur ; la base vérifie elle aussi ses droits (RLS).
 */
export async function exigerAdmin() {
  return (await lireAdmin()) ?? redirect("/admin/connexion");
}
