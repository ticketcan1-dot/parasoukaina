import type { ProduitCarte } from "@/lib/catalogue";
import { Packshot } from "./packshot";

type Props = {
  produit: Pick<ProduitCarte, "imageId" | "forme" | "teinte" | "marque" | "nom" | "contenance">;
  taille?: "vignette" | "grande";
  prioritaire?: boolean;
  className?: string;
};

/** Photo du produit, ou dessin d'emballage tant qu'aucune photo n'est ajoutée. */
export function Visuel({ produit, taille = "vignette", prioritaire = false, className = "packshot" }: Props) {
  if (!produit.imageId) return <Packshot {...produit} className={className} />;
  return (
    // Les photos sont déjà réduites à l'envoi : pas besoin de l'optimiseur d'images.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/${produit.imageId}/${taille}`}
      alt=""
      className={`${className} mix-blend-multiply`}
      loading={prioritaire ? "eager" : "lazy"}
      fetchPriority={prioritaire ? "high" : "auto"}
      decoding="async"
    />
  );
}
