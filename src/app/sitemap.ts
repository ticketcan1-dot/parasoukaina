import type { MetadataRoute } from "next";
import { BESOINS } from "@/lib/besoins";
import { getMarques, getRayons, getSlugsProduits } from "@/lib/catalogue";
import { URL_SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [rayons, marques, produits] = await Promise.all([getRayons(), getMarques(), getSlugsProduits()]);
  const pages = [
    "", "/produits", "/promotions", "/marques", "/contact",
    ...rayons.map((r) => `/rayon/${r.slug}`),
    ...BESOINS.map((b) => `/besoin/${b.slug}`),
    ...marques.map((m) => `/marque/${m.slug}`),
  ];
  return [
    ...pages.map((p) => ({ url: `${URL_SITE}${p}` })),
    ...produits.map((p) => ({ url: `${URL_SITE}/produit/${p.slug}`, lastModified: p.modifieLe })),
  ];
}
