import { slugifier } from "./recherche";

/**
 * Chaque taille est un article à part entière : son prix, son stock, sa photo, son adresse.
 * Deux articles de même marque et de même nom sont les tailles d'un seul produit.
 */
export type Taille = {
  id: number; slug: string; contenance: string; prix: number; ancienPrix: number | null; disponible: boolean; stock: number | null;
};
type Article = Taille & { marque: string; nom: string; imageId: string | null };

export const cleProduit = (p: { marque: string; nom: string }) => `${slugifier(p.marque)}/${slugifier(p.nom)}`;

/** « 1 L » passe après « 500 ml ». Sans nombre, l'ordre alphabétique décide. */
export function mesure(contenance: string): number {
  const lu = contenance.match(/(\d+(?:[.,]\d+)?)\s*([a-zà-ÿ]*)/i);
  if (!lu) return Infinity;
  const facteur = ({ l: 1000, cl: 10, kg: 1000, mg: 0.001 } as Record<string, number>)[lu[2].toLowerCase()] ?? 1;
  return Number(lu[1].replace(",", ".")) * facteur;
}

export function parTaille(a: { contenance: string }, b: { contenance: string }): number {
  const [x, y] = [mesure(a.contenance), mesure(b.contenance)];
  return x === y ? a.contenance.localeCompare(b.contenance, "fr") : x - y;
}

/** Ajoute à chaque article la liste des tailles de son produit (vide s'il n'y en a qu'une) et, à défaut de photo, celle d'une autre taille. */
export function avecTailles<T extends Article>(articles: T[]): (T & { tailles: Taille[] })[] {
  const groupes = new Map<string, T[]>();
  for (const a of articles) {
    const cle = cleProduit(a);
    const groupe = groupes.get(cle);
    if (groupe) groupe.push(a);
    else groupes.set(cle, [a]);
  }
  const listes = new Map<string, { tailles: Taille[]; imageId: string | null }>();
  for (const [cle, groupe] of groupes) {
    const ranges = [...groupe].sort(parTaille);
    listes.set(cle, {
      tailles: ranges.length < 2 ? [] : ranges.map(({ id, slug, contenance, prix, ancienPrix, disponible, stock }) => ({ id, slug, contenance, prix, ancienPrix, disponible, stock })),
      imageId: ranges.find((a) => a.imageId)?.imageId ?? null,
    });
  }
  return articles.map((a) => {
    const { tailles, imageId } = listes.get(cleProduit(a))!;
    return { ...a, imageId: a.imageId ?? imageId, tailles };
  });
}

/** Une seule carte par produit : la première taille rencontrée le représente. */
export function unParProduit<T extends { id: number; tailles: Taille[] }>(articles: T[]): T[] {
  const vus = new Set<number>();
  return articles.filter((a) => {
    const cle = a.tailles[0]?.id ?? a.id;
    return !vus.has(cle) && Boolean(vus.add(cle));
  });
}
