import type { Metadata } from "next";
import Link from "next/link";
import { LIBELLES_STATUT, STATUTS, type Statut } from "@/lib/commande";
import { enMoment } from "@/lib/dates";
import { exigerAdmin } from "@/lib/session";
import { lireTout } from "@/lib/supabase";
import { COLONNES_COMMANDE, enCommandes } from "../donnees";
import { FicheCommande } from "./fiche-commande";

export const metadata: Metadata = { title: "Commandes" };

const LIMITE = 100;

export default async function Page({ searchParams }: PageProps<"/admin/commandes">) {
  const base = await exigerAdmin();
  const p = await searchParams;
  const q = (Array.isArray(p.q) ? p.q[0] : p.q ?? "").trim().slice(0, 60);
  const statut: Statut = STATUTS.find((s) => s === p.statut) ?? "nouvelle";
  let requete = base.from("commandes").select(COLONNES_COMMANDE).order("cree_le", { ascending: false }).limit(LIMITE);
  // Seuls lettres, chiffres, espaces et tirets sont cherchés : le reste a un sens dans la syntaxe des filtres.
  const motif = q.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
  const chiffres = q.replace(/\D/g, "").replace(/^(00212|212|0)/, "");
  if (q) {
    const filtres = [`reference.ilike."%${motif}%"`, `nom.ilike."%${motif}%"`, `ville.ilike."%${motif}%"`];
    if (chiffres.length >= 4) filtres.push(`telephone_cle.like."%${chiffres}%"`);
    requete = requete.or(filtres.join(","));
  } else requete = requete.eq("statut", statut);
  const [liste, statuts] = await Promise.all([
    enCommandes(requete),
    lireTout<{ statut: Statut }>((de, a) => base.from("commandes").select("statut").order("id").range(de, a)),
  ]);
  const nombre = (s: Statut) => statuts.filter((c) => c.statut === s).length;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl">Commandes</h1>
        <form action="/admin/commandes" role="search" className="flex w-full gap-2 sm:w-auto">
          <input key={q} type="search" name="q" defaultValue={q} aria-label="Chercher une commande" placeholder="Nom, téléphone, référence" className="champ sm:w-72" />
          <button type="submit" className="bouton min-h-11 px-4 text-sm">Chercher</button>
        </form>
      </div>
      {q ? (
        <p className="mt-4 border-b border-trait pb-3 text-sm">
          {liste.length} commande{liste.length > 1 ? "s" : ""} pour « {q} ». <Link href="/admin/commandes" className="lien">Tout afficher</Link>
        </p>
      ) : (
        <nav aria-label="État des commandes" className="mt-4 flex gap-5 overflow-x-auto overflow-y-hidden border-b border-trait [scrollbar-width:none]">
          {STATUTS.map((s) => (
            <Link key={s} href={`/admin/commandes?statut=${s}`} aria-current={s === statut ? "page" : undefined} className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 text-sm font-bold ${s === statut ? "border-vert text-vert" : "border-transparent text-doux hover:text-encre"}`}>
              {LIBELLES_STATUT[s]} ({nombre(s)})
            </Link>
          ))}
        </nav>
      )}
      {liste.length === 0 ? (
        <p className="py-10 text-doux">
          {q ? "Aucune commande trouvée." : statut === "nouvelle" ? "Aucune commande à confirmer. Les nouvelles commandes du site arrivent ici." : "Aucune commande dans cet état."}
        </p>
      ) : (
        <ul className="divide-y divide-trait">
          {liste.map((c) => <li key={c.id}><FicheCommande commande={c} date={enMoment(c.creeLe)} /></li>)}
        </ul>
      )}
      {liste.length === LIMITE && <p className="py-4 text-sm text-doux">Les {LIMITE} commandes les plus récentes sont affichées. Utilisez la recherche pour retrouver les autres.</p>}
    </>
  );
}
