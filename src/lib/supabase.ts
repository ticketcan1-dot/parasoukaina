import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
/** Clé publique (sb_publishable_…). La clé secrète n'est jamais utilisée par le site. */
export const SUPABASE_CLE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const baseConfiguree = Boolean(SUPABASE_URL && SUPABASE_CLE);

/** Lecture du catalogue, sans cookie : le résultat peut être mis en cache pour tous. */
export const clientPublic = () => createClient(SUPABASE_URL, SUPABASE_CLE, { auth: { persistSession: false, autoRefreshToken: false } });

/** Client lié à la session de l'administrateur. */
export async function clientSession() {
  // La session dépend de l'heure et du visiteur : jamais de prérendu.
  await connection();
  const magasin = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_CLE, {
    cookies: {
      getAll: () => magasin.getAll(),
      setAll(liste) {
        try {
          liste.forEach(({ name, value, options }) => magasin.set(name, value, options));
        } catch {
          // Pendant l'affichage d'une page, les cookies sont en lecture seule : proxy.ts les renouvelle.
        }
      },
    },
  });
}

type Reponse<T> = { data: T; error: { message: string; code?: string } | null };

/** Renvoie les données ou lève l'erreur de Supabase. */
export async function lire<T>(requete: PromiseLike<Reponse<T>>): Promise<NonNullable<T>> {
  const { data, error } = await requete;
  if (error) throw Object.assign(new Error(error.message), { code: error.code });
  return data as NonNullable<T>;
}

/** Supabase renvoie au plus 1000 lignes par requête : on lit la suite page par page. */
export async function lireTout<T>(page: (de: number, a: number) => PromiseLike<Reponse<T[] | null>>): Promise<T[]> {
  const tout: T[] = [];
  for (let de = 0; ; de += 1000) {
    const lignes = await lire(page(de, de + 999));
    tout.push(...lignes);
    if (lignes.length < 1000) return tout;
  }
}

/** Vrai si les tables n'existent pas encore (supabase/installation.sql pas encore exécuté). */
export const tablesAbsentes = (erreur: unknown) => ["PGRST205", "42P01"].includes(String((erreur as { code?: string })?.code));
