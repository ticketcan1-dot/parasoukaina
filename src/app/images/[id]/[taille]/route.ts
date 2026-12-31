import { baseConfiguree, clientPublic } from "@/lib/supabase";

const introuvable = () => new Response("Image introuvable", { status: 404 });

/** L'adresse contient l'empreinte de l'image : elle peut rester en cache indéfiniment. */
export async function GET(_requete: Request, { params }: RouteContext<"/images/[id]/[taille]">) {
  const { id, taille } = await params;
  if (!baseConfiguree || !/^[a-f0-9]{32}$/.test(id) || (taille !== "vignette" && taille !== "grande")) return introuvable();
  const { data, error } = await clientPublic().from("images").select(`type, base64:${taille}`).eq("id", id).maybeSingle<{ type: string; base64: string }>();
  if (error) return new Response("Image momentanément indisponible", { status: 503 });
  if (!data) return introuvable();
  return new Response(new Uint8Array(Buffer.from(data.base64, "base64")), {
    headers: {
      "Content-Type": data.type,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
