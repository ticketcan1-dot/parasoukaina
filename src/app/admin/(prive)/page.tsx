import type { Metadata } from "next";
import Link from "next/link";
import { LIBELLES_STATUT, STATUTS_OUVERTS, STOCK_BAS } from "@/lib/commande";
import { decaler, enJourLong, enMoment, jourDe } from "@/lib/dates";
import { formaterPrix } from "@/lib/prix";
import { exigerAdmin } from "@/lib/session";
import { lire, lireTout } from "@/lib/supabase";
import { COLONNES_COMMANDE, enCommandes, lireReglages } from "./donnees";
import { GraphiqueVentes, type JourVente } from "./graphique";

export const metadata: Metadata = { title: "Tableau de bord" };

type Vente = JourVente & { encaisse: number };
type StockBas = { id: number; nom: string; marque: string; stock: number };

const somme = (liste: Vente[], cle: "montant" | "encaisse" | "commandes") => liste.reduce((n, v) => n + v[cle], 0);
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

export default async function Page() {
  const base = await exigerAdmin();
  const aujourdhui = jourDe(new Date());
  const debutMois = `${aujourdhui.slice(0, 7)}-01`;
  const debut = decaler(aujourdhui, -29);
  const [ventes, reglages, recentes, proches, bas, aConfirmer] = await Promise.all([
    lire(base.from("ventes_par_jour").select("*").gte("jour", debut < debutMois ? debut : debutMois).overrideTypes<Vente[], { merge: false }>()),
    lireReglages(base),
    enCommandes(base.from("commandes").select(COLONNES_COMMANDE).order("cree_le", { ascending: false }).limit(6)),
    enCommandes(base.from("commandes").select(COLONNES_COMMANDE).in("statut", STATUTS_OUVERTS).lte("date_livraison", decaler(aujourdhui, 2)).order("date_livraison").limit(20)),
    lire(base.from("produits").select("id, nom, marque, stock").lte("stock", STOCK_BAS).eq("publie", true).order("stock").limit(8).overrideTypes<StockBas[], { merge: false }>()),
    lireTout<{ id: number }>((de, a) => base.from("commandes").select("id").eq("statut", "nouvelle").order("id").range(de, a)),
  ]);
  const parJour = new Map(ventes.map((v) => [v.jour, v]));
  const jours = Array.from({ length: 30 }, (_, i) => decaler(debut, i)).map((jour) => ({ jour, commandes: parJour.get(jour)?.commandes ?? 0, montant: parJour.get(jour)?.montant ?? 0 }));
  const jourMeme = ventes.filter((v) => v.jour === aujourdhui);
  const mois = ventes.filter((v) => v.jour >= debutMois);
  const chiffres = [
    { titre: "Aujourd’hui", valeur: formaterPrix(somme(jourMeme, "montant")), detail: pluriel(somme(jourMeme, "commandes"), "commande") },
    { titre: "Ce mois-ci", valeur: formaterPrix(somme(mois, "montant")), detail: pluriel(somme(mois, "commandes"), "commande") },
    { titre: "Encaissé ce mois-ci", valeur: formaterPrix(somme(mois, "encaisse")), detail: "commandes remises au client" },
    { titre: "À confirmer", valeur: String(aConfirmer.length), detail: "voir ces commandes", href: "/admin/commandes" },
  ];
  const manquants = [!reglages.telephone && "votre numéro WhatsApp", !reglages.adresse && "votre adresse", !reglages.horaires && "vos horaires"].filter(Boolean);
  const ligne = "flex min-h-12 flex-wrap items-center justify-between gap-x-4 py-2 text-sm hover:bg-brume";
  return (
    <>
      <h1 className="text-2xl">Tableau de bord</h1>
      {(manquants.length > 0 || reglages.modeDemo) && (
        <p className="mt-4 border-l-4 border-soleil bg-brume px-4 py-3 text-sm">
          {manquants.length > 0 && <>Il manque encore {manquants.join(", ")}. </>}
          {reglages.modeDemo && <>Le site est en préparation : les produits et les prix sont des exemples. </>}
          <Link href="/admin/reglages" className="lien">Ouvrir les réglages</Link>
        </p>
      )}
      <dl className="mt-6 grid grid-cols-2 border-l border-t border-trait lg:grid-cols-4">
        {chiffres.map((c) => (
          <div key={c.titre} className="relative border-b border-r border-trait p-4 lg:p-5">
            <dt className="text-sm font-bold text-doux">{c.titre}</dt>
            <dd className="mt-1 text-xl font-extrabold text-vert lg:text-2xl">{c.valeur}</dd>
            <dd className="text-xs text-doux">{c.href ? <Link href={c.href} className="underline underline-offset-4 after:absolute after:inset-0">{c.detail}</Link> : c.detail}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10"><GraphiqueVentes jours={jours} /></div>
      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <section>
          <h2 className="text-lg">À remettre sous 48 h</h2>
          {proches.length === 0 ? <p className="mt-2 text-sm text-doux">Rien de prévu. Donnez une date à vos commandes pour les voir ici.</p> : (
            <ul className="mt-2 divide-y divide-trait border-y border-trait">
              {proches.map((c) => (
                <li key={c.id}><Link href={`/admin/commandes?q=${c.reference}`} className={ligne}>
                  <span><span className="font-bold">{c.nom}</span>{c.ville && `, ${c.ville}`}</span>
                  <span className={c.dateLivraison! < aujourdhui ? "font-bold text-erreur" : "text-doux"}>{c.dateLivraison! < aujourdhui ? "En retard, " : ""}{c.dateLivraison === aujourdhui ? "aujourd’hui" : enJourLong(c.dateLivraison!)}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="text-lg">Stock à renouveler</h2>
          {bas.length === 0 ? <p className="mt-2 text-sm text-doux">Aucun produit suivi n’est presque épuisé.</p> : (
            <ul className="mt-2 divide-y divide-trait border-y border-trait">
              {bas.map((p) => (
                <li key={p.id}><Link href={`/admin/produits/${p.id}`} className={ligne}>
                  <span><span className="font-bold">{p.marque}</span> {p.nom}</span>
                  <span className={p.stock === 0 ? "font-bold text-erreur" : "text-doux"}>{p.stock === 0 ? "Épuisé" : `Reste ${p.stock}`}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="lg:col-span-2">
          <h2 className="text-lg">Dernières commandes</h2>
          {recentes.length === 0 ? <p className="mt-2 text-sm text-doux">Les commandes du site arriveront ici.</p> : (
            <ul className="mt-2 divide-y divide-trait border-y border-trait">
              {recentes.map((c) => (
                <li key={c.id}><Link href={`/admin/commandes?q=${c.reference}`} className={ligne}>
                  <span><span className="font-bold">{c.nom}</span>, {c.reference}</span>
                  <span className="text-doux">{enMoment(c.creeLe)}</span>
                  <span><span className="font-bold">{formaterPrix(c.total)}</span>, {LIBELLES_STATUT[c.statut]}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
