import type { Metadata } from "next";
import Link from "next/link";
import { LIBELLES_STATUT, STATUTS_OUVERTS, type Commande } from "@/lib/commande";
import { decaler, enJourLong, jourDe } from "@/lib/dates";
import { formaterPrix } from "@/lib/prix";
import { exigerAdmin } from "@/lib/session";
import { COLONNES_COMMANDE, enCommandes } from "../donnees";

export const metadata: Metadata = { title: "Livraisons" };

const nomMois = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function Page({ searchParams }: PageProps<"/admin/livraisons">) {
  const base = await exigerAdmin();
  const aujourdhui = jourDe(new Date());
  const demande = String((await searchParams).mois ?? "");
  const mois = /^20\d\d-(0[1-9]|1[0-2])$/.test(demande) ? demande : aujourdhui.slice(0, 7);
  const premier = `${mois}-01`;
  const suivant = decaler(premier, 31).slice(0, 7);
  const precedent = decaler(premier, -1).slice(0, 7);
  const [duMois, retard, sansDate] = await Promise.all([
    enCommandes(base.from("commandes").select(COLONNES_COMMANDE).neq("statut", "annulee").gte("date_livraison", premier).lt("date_livraison", `${suivant}-01`).order("date_livraison").order("id")),
    enCommandes(base.from("commandes").select(COLONNES_COMMANDE).in("statut", STATUTS_OUVERTS).lt("date_livraison", aujourdhui).order("date_livraison")),
    enCommandes(base.from("commandes").select(COLONNES_COMMANDE).in("statut", STATUTS_OUVERTS).is("date_livraison", null).order("cree_le")),
  ]);
  const parJour = Map.groupBy(duMois, (c) => c.dateLivraison!);
  const decalage = (new Date(`${premier}T00:00:00Z`).getUTCDay() + 6) % 7;
  const nbJours = (Date.parse(`${suivant}-01`) - Date.parse(premier)) / 86_400_000;
  const jours = Array.from({ length: nbJours }, (_, i) => decaler(premier, i));
  const fleche = "inline-flex size-11 items-center justify-center rounded-lg text-xl text-vert hover:bg-brume";
  return (
    <>
      <h1 className="text-2xl">Livraisons et retraits</h1>
      <p className="mt-1 text-doux">La date se choisit dans chaque commande, sous « Date, frais et note ».</p>
      <Groupe titre="En retard" liste={retard} alerte />
      <Groupe titre="Sans date" liste={sansDate} />
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-xl first-letter:uppercase">{nomMois.format(new Date(premier))}</h2>
        <div className="flex">
          <Link href={`/admin/livraisons?mois=${precedent}`} aria-label="Mois précédent" className={fleche}>←</Link>
          <Link href={`/admin/livraisons?mois=${suivant}`} aria-label="Mois suivant" className={fleche}>→</Link>
        </div>
      </div>

      {/* Ordinateur : grille du mois. Téléphone : seulement les jours occupés, en liste. */}
      <div className="mt-3 hidden grid-cols-7 border-l border-t border-trait lg:grid">
        {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((j) => <p key={j} className="border-b border-r border-trait bg-brume px-2 py-1.5 text-xs font-bold text-doux">{j}</p>)}
        {Array.from({ length: decalage }, (_, i) => <div key={i} className="border-b border-r border-trait" />)}
        {jours.map((jour) => (
          <div key={jour} className={`min-h-28 border-b border-r border-trait p-1.5 ${jour === aujourdhui ? "bg-brume" : ""}`}>
            <p className={`text-xs font-bold ${jour === aujourdhui ? "text-vert" : "text-doux"}`}>{Number(jour.slice(8))}{jour === aujourdhui && ", aujourd’hui"}</p>
            <ul className="mt-1 space-y-1">
              {(parJour.get(jour) ?? []).map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/commandes?q=${c.reference}`} title={`${c.reference}, ${LIBELLES_STATUT[c.statut]}`} className={`block truncate rounded px-1.5 py-1 text-xs font-semibold ${c.statut === "terminee" ? "bg-trait text-doux line-through" : "bg-vert text-white hover:bg-vert-fonce"}`}>
                    {c.nom}{c.ville && `, ${c.ville}`}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="lg:hidden">
        {parJour.size === 0 && <p className="py-4 text-doux">Rien de prévu ce mois-ci.</p>}
        {[...parJour].map(([jour, liste]) => <Groupe key={jour} titre={jour === aujourdhui ? "Aujourd’hui" : enJourLong(jour)} liste={liste} />)}
      </div>
    </>
  );
}

function Groupe({ titre, liste, alerte = false }: { titre: string; liste: Commande[]; alerte?: boolean }) {
  if (liste.length === 0) return null;
  return (
    <section className="mt-6">
      <h3 className={`text-base first-letter:uppercase ${alerte ? "text-erreur" : ""}`}>{titre} ({liste.length})</h3>
      <ul className="mt-1 divide-y divide-trait border-y border-trait">
        {liste.map((c) => (
          <li key={c.id}>
            <Link href={`/admin/commandes?q=${c.reference}`} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 py-2 text-sm hover:bg-brume">
              <span><span className="font-bold">{c.nom}</span>, {c.mode === "livraison" ? `${c.adresse}, ${c.ville}` : "retrait sur place"}</span>
              <span className="text-doux">{alerte && c.dateLivraison ? `prévue ${enJourLong(c.dateLivraison)}, ` : ""}{LIBELLES_STATUT[c.statut]}, {formaterPrix(c.total)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
