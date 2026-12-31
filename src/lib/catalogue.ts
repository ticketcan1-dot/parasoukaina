import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PRODUITS_DEMO, RAYONS_DEMO } from "@/db/demo";
import { slugifier } from "./recherche";
import { REGLAGES_PAR_DEFAUT, type Reglages } from "./reglages";
import { avecTailles, unParProduit, type Taille } from "./tailles";
import { baseConfiguree, clientPublic, lire, lireTout, tablesAbsentes } from "./supabase";

/**
 * Lectures publiques. Tout est mis en cache et rafraîchi quand le gérant
 * enregistre une modification (voir ETIQUETTE dans les actions du backoffice).
 */
export const ETIQUETTE = { catalogue: "catalogue", reglages: "reglages" } as const;

const DUREE = { stale: 300, revalidate: 86_400, expire: 31_536_000 };
const DUREE_DEMO = { stale: 300, revalidate: 60, expire: 3600 };

/**
 * Tant que la base n'est pas installée, le site montre le catalogue de démonstration.
 * Toute autre panne remonte : on n'affiche jamais de faux prix à la place des vrais.
 */
async function ouDemo<T>(lecture: () => Promise<T>, demo: () => T): Promise<T> {
  if (baseConfiguree) {
    try {
      const resultat = await lecture();
      cacheLife(DUREE);
      return resultat;
    } catch (erreur) {
      if (!tablesAbsentes(erreur)) throw erreur;
    }
  }
  cacheLife(DUREE_DEMO);
  return demo();
}

export type ProduitCarte = {
  id: number;
  slug: string;
  nom: string;
  marque: string;
  contenance: string;
  rayon: string;
  rayonSlug: string;
  sousRayon: string | null;
  besoins: string[];
  prix: number;
  ancienPrix: number | null;
  disponible: boolean;
  /** null : quantité non suivie. */
  stock: number | null;
  vedette: boolean;
  forme: string;
  teinte: string;
  imageId: string | null;
  /** Toutes les tailles du produit, de la plus petite à la plus grande. Vide s'il n'y en a qu'une. */
  tailles: Taille[];
};

const COLONNES_CARTE =
  "id, slug, nom, marque, contenance, sousRayon:sous_rayon, besoins, prix, ancienPrix:ancien_prix, disponible, stock, vedette, forme, teinte, imageId:image_id, rayons!inner(nom, slug)";

type LigneCarte = Omit<ProduitCarte, "rayon" | "rayonSlug" | "tailles"> & { rayons: { nom: string; slug: string } };
const enCarte = <L extends LigneCarte>({ rayons, ...p }: L) => ({ ...p, rayon: rayons.nom, rayonSlug: rayons.slug });

export type Rayon = { id: number; slug: string; nom: string; description: string; sousRayons: string[]; position: number };

const demo = PRODUITS_DEMO.map((p, i) => {
  const rayon = RAYONS_DEMO.find((r) => r.slug === p.rayon)!;
  return { ...p, id: i + 1, slug: slugifier(`${p.marque} ${p.nom} ${p.contenance}`), besoins: p.besoins as string[], rayon: rayon.nom, rayonSlug: rayon.slug, stock: null, imageId: null };
});

export async function getReglages(): Promise<Reglages> {
  "use cache";
  cacheTag(ETIQUETTE.reglages);
  return ouDemo(
    async () => {
      const { data, error } = await clientPublic().from("reglages").select("valeurs").eq("id", 1).maybeSingle();
      if (error) throw Object.assign(new Error(error.message), { code: error.code });
      return { ...REGLAGES_PAR_DEFAUT, ...(data?.valeurs as Partial<Reglages> | undefined) };
    },
    () => REGLAGES_PAR_DEFAUT,
  );
}

export async function getRayons(): Promise<Rayon[]> {
  "use cache";
  cacheTag(ETIQUETTE.catalogue);
  return ouDemo(
    () => lire(clientPublic().from("rayons").select("id, slug, nom, description, sousRayons:sous_rayons, position").order("position").order("id").overrideTypes<Rayon[], { merge: false }>()),
    () => RAYONS_DEMO.map((r, position) => ({ ...r, id: position + 1, position })),
  );
}

/** Tous les articles visibles, une ligne par taille, dans l'ordre d'affichage : en stock, mis en avant, puis par marque, par nom et par prix. */
async function getCatalogue(): Promise<ProduitCarte[]> {
  "use cache";
  cacheTag(ETIQUETTE.catalogue);
  return ouDemo(
    async () => {
      const lignes = await lireTout<LigneCarte>((de, a) =>
        clientPublic().from("produits").select(COLONNES_CARTE).eq("publie", true)
          .order("disponible", { ascending: false }).order("vedette", { ascending: false }).order("marque").order("nom").order("prix").order("id")
          .range(de, a).overrideTypes<LigneCarte[], { merge: false }>(),
      );
      return avecTailles(lignes.map(enCarte));
    },
    () =>
      avecTailles([...demo]
        .sort((a, b) => Number(b.disponible) - Number(a.disponible) || Number(b.vedette) - Number(a.vedette) || a.marque.localeCompare(b.marque) || a.nom.localeCompare(b.nom) || a.prix - b.prix)
        // La liste n'a pas besoin des textes de la fiche.
        .map((p) => ({ id: p.id, slug: p.slug, nom: p.nom, marque: p.marque, contenance: p.contenance, rayon: p.rayon, rayonSlug: p.rayonSlug, sousRayon: p.sousRayon, besoins: p.besoins, prix: p.prix, ancienPrix: p.ancienPrix, disponible: p.disponible, stock: p.stock, vedette: p.vedette, forme: p.forme, teinte: p.teinte, imageId: p.imageId }))),
  );
}

type Filtre =
  | { type: "tout" }
  | { type: "vedettes"; limite: number }
  | { type: "promotions"; limite?: number }
  | { type: "rayon"; slug: string }
  | { type: "besoin"; slug: string };

/** Tous les articles, une ligne par taille : pour le panier et la recherche. */
export const getArticles = () => getCatalogue();

/** Une carte par produit, quel que soit son nombre de tailles. */
export async function getProduits(filtre: Filtre): Promise<ProduitCarte[]> {
  const tous = await getCatalogue();
  const liste =
    filtre.type === "vedettes" ? tous.filter((p) => p.vedette && p.disponible)
    : filtre.type === "promotions" ? tous.filter((p) => p.ancienPrix !== null && p.ancienPrix > p.prix)
    : filtre.type === "rayon" ? tous.filter((p) => p.rayonSlug === filtre.slug)
    : filtre.type === "besoin" ? tous.filter((p) => p.besoins.includes(filtre.slug))
    : tous;
  const produits = unParProduit(liste);
  return "limite" in filtre && filtre.limite ? produits.slice(0, filtre.limite) : produits;
}

export type ProduitFiche = ProduitCarte & { resume: string; description: string; utilisation: string };

export async function getProduit(slug: string): Promise<ProduitFiche | null> {
  const [fiche, tous] = await Promise.all([lireFiche(slug), getCatalogue()]);
  if (!fiche) return null;
  const carte = tous.find((p) => p.id === fiche.id);
  return { ...fiche, imageId: carte?.imageId ?? fiche.imageId, tailles: carte?.tailles ?? [] };
}

async function lireFiche(slug: string): Promise<Omit<ProduitFiche, "tailles"> | null> {
  "use cache";
  cacheTag(ETIQUETTE.catalogue);
  return ouDemo(
    async () => {
      type Ligne = LigneCarte & Pick<ProduitFiche, "resume" | "description" | "utilisation">;
      const [ligne] = await lire(
        clientPublic().from("produits").select(`${COLONNES_CARTE}, resume, description, utilisation`).eq("slug", slug).eq("publie", true).limit(1).overrideTypes<Ligne[], { merge: false }>(),
      );
      return ligne ? enCarte(ligne) : null;
    },
    () => demo.find((p) => p.slug === slug) ?? null,
  );
}

/** Même sous-rayon d'abord, puis le reste du rayon. */
export async function getProduitsProches({ id, tailles, rayonSlug, sousRayon }: ProduitCarte) {
  const memes = new Set([id, ...tailles.map((t) => t.id)]);
  const voisins = unParProduit((await getCatalogue()).filter((p) => p.disponible && p.rayonSlug === rayonSlug && !memes.has(p.id)));
  return [...voisins.filter((p) => p.sousRayon === sousRayon), ...voisins.filter((p) => p.sousRayon !== sousRayon)].slice(0, 4);
}

export async function getMarques() {
  const totaux = new Map<string, number>();
  for (const { marque } of unParProduit(await getCatalogue())) totaux.set(marque, (totaux.get(marque) ?? 0) + 1);
  return [...totaux].map(([nom, total]) => ({ nom, total, slug: slugifier(nom) })).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

export async function getProduitsMarque(slug: string) {
  const produits = unParProduit((await getCatalogue()).filter((p) => slugifier(p.marque) === slug));
  return produits.length > 0 ? { nom: produits[0].marque, produits } : null;
}

export async function getSlugsProduits(): Promise<{ slug: string; modifieLe?: string }[]> {
  "use cache";
  cacheTag(ETIQUETTE.catalogue);
  return ouDemo<{ slug: string; modifieLe?: string }[]>(
    () => lireTout((de, a) => clientPublic().from("produits").select("slug, modifieLe:modifie_le").eq("publie", true).order("id").range(de, a).overrideTypes<{ slug: string; modifieLe: string }[], { merge: false }>()),
    () => demo.map(({ slug }) => ({ slug })),
  );
}
