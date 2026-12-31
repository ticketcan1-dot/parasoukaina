import Link from "next/link";
import type { ProduitCarte } from "@/lib/catalogue";
import { remise } from "@/lib/prix";

/** Bannière défilante. Les promotions en cours s'annoncent d'elles-mêmes et disparaissent avec elles. */
export function Bandeau({ messages, promotions }: { messages: string[]; promotions: ProduitCarte[] }) {
  const meilleure = Math.max(0, ...promotions.map((p) => remise(p.prix, p.ancienPrix) ?? 0));
  const elements: { texte: string; href?: string }[] = [
    ...(meilleure > 0 ? [{ texte: `Promotions : jusqu’à −${meilleure} % sur ${promotions.length} produit${promotions.length > 1 ? "s" : ""}`, href: "/promotions" }] : []),
    ...messages.filter(Boolean).map((texte) => ({ texte })),
  ];
  if (elements.length === 0) return null;
  const longueur = elements.reduce((n, e) => n + e.texte.length + 6, 0);
  // Une bande plus large que l'écran, jouée deux fois : la boucle ne se voit pas.
  const tours = Math.ceil(420 / longueur);
  const bande = (copie: number) => (
    <ul key={copie} aria-hidden={copie > 0 || undefined} className="flex shrink-0">
      {Array.from({ length: tours }, (_, tour) =>
        elements.map((e) => (
          <li key={`${tour}-${e.texte}`} aria-hidden={tour > 0 || undefined} className="flex items-center whitespace-nowrap">
            {e.href ? (
              <Link href={e.href} tabIndex={copie + tour > 0 ? -1 : undefined} className="inline-flex min-h-9 items-center text-[#ffd9a3] underline-offset-4 hover:underline">{e.texte}</Link>
            ) : (
              <span className="inline-flex min-h-9 items-center">{e.texte}</span>
            )}
            <span aria-hidden="true" className="mx-6 size-1.5 rounded-full bg-feuille" />
          </li>
        )),
      )}
    </ul>
  );
  return (
    <div role="region" aria-label="Annonces" className="defilement overflow-hidden bg-vert text-xs font-semibold text-white">
      <div className="flex w-max" style={{ animationDuration: `${Math.round((longueur * tours) / 7)}s` }}>
        {[0, 1].map(bande)}
      </div>
    </div>
  );
}
