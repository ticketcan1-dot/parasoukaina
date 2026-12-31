import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Renouvelle la session de l'administrateur et écarte les visiteurs non connectés (chaque page revérifie ses droits). La boutique n'est pas concernée et reste statique. */
export async function proxy(requete: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let reponse = NextResponse.next({ request: requete });
  if (!url || !cle) return reponse;
  const base = createServerClient(url, cle, {
    cookies: {
      getAll: () => requete.cookies.getAll(),
      setAll(liste) {
        liste.forEach(({ name, value }) => requete.cookies.set(name, value));
        reponse = NextResponse.next({ request: requete });
        liste.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await base.auth.getClaims();
  if (data?.claims.app_metadata?.role !== "admin" && !requete.nextUrl.pathname.startsWith("/admin/connexion")) {
    return NextResponse.redirect(new URL("/admin/connexion", requete.url));
  }
  return reponse;
}

export const config = { matcher: "/admin/:path*" };
