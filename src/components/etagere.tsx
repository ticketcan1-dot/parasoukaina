import Link from "next/link";
import type { ProduitCarte } from "@/lib/catalogue";
import { IconeSuite } from "./icones";
import { BoutonAjoutRapide } from "./panier/boutons";
import { Prix } from "./prix";
import { Visuel } from "./visuel";

type Props = { produits: ProduitCarte[]; className?: string; prioritaires?: number; niveauTitre?: "h2" | "h3" };

export function Etagere({ produits, className = "", prioritaires = 0, niveauTitre = "h3" }: Props) {
  return (
    <ul className={`etagere ${className}`}>
      {produits.map((produit, i) => (
        <li key={produit.id} className="group">
          <Article produit={produit} prioritaire={i < prioritaires} Titre={niveauTitre} />
        </li>
      ))}
    </ul>
  );
}

function Article({ produit, prioritaire, Titre }: { produit: ProduitCarte; prioritaire: boolean; Titre: "h2" | "h3" }) {
  return (
    <article className="relative flex grow flex-col">
      <div className={`rayonnage ${produit.disponible ? "" : "opacity-45"}`}>
        <Visuel produit={produit} prioritaire={prioritaire} />
      </div>
      <div className="flex grow flex-col px-2.5 pt-3 sm:px-4">
        <p className="text-xs font-bold text-doux">{produit.marque}</p>
        <Titre className="mt-0.5 text-sm font-semibold tracking-normal text-encre">
          {/* Le lien couvre toute la carte ; le bouton d'ajout passe au-dessus. */}
          <Link
            href={`/produit/${produit.slug}`}
            className="line-clamp-3 after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4"
          >
            {produit.nom}
          </Link>
        </Titre>
        <p className="text-xs text-doux">{produit.tailles.length > 0 ? `${produit.tailles.length} tailles : ${produit.tailles.map((t) => t.contenance).join(", ")}` : produit.contenance}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          {produit.disponible ? (
            <>
              <Prix prix={produit.prix} ancienPrix={produit.ancienPrix} aPartirDe={produit.tailles.some((t) => t.disponible && t.prix > produit.prix)} />
              {produit.tailles.length > 0 ? (
                // La carte entière mène à la fiche, où l'on choisit sa taille.
                <span aria-hidden="true" className="-mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-tablette bg-white text-vert group-hover:border-vert"><IconeSuite /></span>
              ) : (
                <BoutonAjoutRapide id={produit.id} nom={`${produit.marque} ${produit.nom}`} />
              )}
            </>
          ) : (
            <p className="flex min-h-11 items-center text-sm font-bold text-doux">Épuisé</p>
          )}
        </div>
      </div>
    </article>
  );
}
