"use server";

import { redirect } from "next/navigation";
import { baseConfiguree, clientSession } from "@/lib/supabase";

export async function seConnecter(_etat: string, champs: FormData): Promise<string> {
  if (!baseConfiguree) return "Le site n’est pas encore relié à sa base de données.";
  const base = await clientSession();
  // Supabase limite lui-même les essais répétés.
  const { data, error } = await base.auth.signInWithPassword({
    email: String(champs.get("email") ?? "").trim(),
    password: String(champs.get("motdepasse") ?? ""),
  });
  if (error?.status === 429) return "Trop d’essais. Réessayez dans quelques minutes.";
  if (error && error.code !== "invalid_credentials") return "La connexion n’a pas abouti. Réessayez dans un instant.";
  if (error) return "E-mail ou mot de passe incorrect.";
  if (data.user.app_metadata?.role !== "admin") {
    await base.auth.signOut();
    return "Ce compte n’a pas accès à la gestion du site.";
  }
  redirect("/admin");
}

export async function seDeconnecter() {
  if (baseConfiguree) await (await clientSession()).auth.signOut({ scope: "local" });
  redirect("/admin/connexion");
}
