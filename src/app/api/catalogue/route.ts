import { getProduits } from "@/lib/catalogue";

/** Fichier statique utilisé par la recherche et le panier. */
export async function GET() {
  return Response.json(await getProduits({ type: "tout" }));
}
