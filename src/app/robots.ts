import type { MetadataRoute } from "next";
import { getReglages } from "@/lib/catalogue";
import { URL_SITE } from "@/lib/site";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { modeDemo } = await getReglages();
  if (modeDemo) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/panier", "/commande"] }, sitemap: `${URL_SITE}/sitemap.xml` };
}
