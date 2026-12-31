"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Case, Groupe, Selection, Texte, TexteLong } from "@/components/admin/champs";
import { Packshot } from "@/components/packshot";
import { BESOINS } from "@/lib/besoins";
import { TAILLES_MAX } from "@/lib/produit-form";
import { FORMES, TEINTES } from "@/lib/packshot";
import { enregistrerProduit, supprimerProduit } from "../actions";
import { reduirePhoto, type Photo } from "./reduire-photo";

export type TailleModifiable = {
  id: number; contenance: string; prix: number; ancienPrix: number | null; disponible: boolean; stock: number | null; imageId: string | null;
};
export type ProduitModifiable = {
  id: number; slug: string; nom: string; marque: string; rayonId: number; sousRayon: string | null; besoins: string[]; publie: boolean; vedette: boolean;
  resume: string; description: string; utilisation: string; forme: string; teinte: string; tailles: TailleModifiable[];
};
type Props = { produit?: ProduitModifiable; rayons: { id: number; nom: string; sousRayons: string[] }[]; marques: string[] };

type TailleSaisie = {
  cle: number; id: number | null; contenance: string; prix: string; ancienPrix: string; stock: string; disponible: boolean;
  /** Stock chargé avec la page : s'il n'est pas modifié, il n'est pas renvoyé. */
  stockInitial: string | null; imageId: string | null; photo: Photo | null | undefined;
};

const enSaisie = (centimes?: number | null) => (centimes ? (centimes / 100).toFixed(centimes % 100 ? 2 : 0).replace(".", ",") : "");
const VIERGE: TailleSaisie = { cle: 0, id: null, contenance: "", prix: "", ancienPrix: "", stock: "", disponible: true, stockInitial: null, imageId: null, photo: undefined };

export function FormulaireProduit({ produit: p, rayons, marques }: Props) {
  const formulaire = useRef<HTMLFormElement>(null);
  const prochaineCle = useRef(1);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [rayonId, setRayonId] = useState(p?.rayonId ?? rayons[0]?.id ?? 0);
  const [apercu, setApercu] = useState({ forme: p?.forme ?? "flacon", teinte: p?.teinte ?? "vert", marque: p?.marque ?? "", nom: p?.nom ?? "" });
  const [tailles, setTailles] = useState<TailleSaisie[]>(() =>
    p
      ? p.tailles.map((t) => ({
          cle: -t.id, id: t.id, contenance: t.contenance, prix: enSaisie(t.prix), ancienPrix: enSaisie(t.ancienPrix), stock: t.stock?.toString() ?? "",
          stockInitial: t.stock?.toString() ?? "", disponible: t.disponible, imageId: t.imageId, photo: undefined,
        }))
      : [VIERGE],
  );
  const [envoi, demarrer] = useTransition();
  const sousRayons = rayons.find((r) => r.id === rayonId)?.sousRayons ?? [];
  const suivre = (cle: keyof typeof apercu) => (e: { target: { value: string } }) => setApercu((a) => ({ ...a, [cle]: e.target.value }));
  const adresse = (t: TailleSaisie) => (t.photo ? t.photo.grande : t.photo === undefined && t.imageId ? `/images/${t.imageId}/vignette` : null);
  const sansPhoto = !tailles.some(adresse);
  const regler = (cle: number, changement: Partial<TailleSaisie>) => setTailles((liste) => liste.map((t) => (t.cle === cle ? { ...t, ...changement } : t)));

  function ajouterTaille() {
    const modele = tailles[tailles.length - 1];
    // Même prix et même quantité au départ : il ne reste qu'à changer ce qui diffère.
    setTailles([...tailles, { ...VIERGE, cle: prochaineCle.current++, prix: modele.prix, ancienPrix: modele.ancienPrix, stock: modele.stock, disponible: modele.disponible }]);
    setErreurs({});
  }

  function retirerTaille(t: TailleSaisie) {
    if (t.id !== null && !confirm(`Retirer la taille « ${t.contenance} » ? Elle sera supprimée du site quand vous enregistrerez.`)) return;
    setTailles((liste) => liste.filter((x) => x.cle !== t.cle));
    setErreurs({});
  }

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (nom: string) => String(f.get(nom) ?? "");
    setErreurs({});
    demarrer(async () => {
      try {
        const r = await enregistrerProduit(p?.tailles.map((x) => x.id) ?? [], {
          nom: t("nom"), marque: t("marque"), rayonId, sousRayon: t("sousRayon"), besoins: f.getAll("besoins").map(String),
          publie: f.has("publie"), vedette: f.has("vedette"), resume: t("resume"), description: t("description"), utilisation: t("utilisation"),
          forme: apercu.forme, teinte: apercu.teinte,
          tailles: tailles.map((x) => ({
            id: x.id, contenance: x.contenance, prix: x.prix, ancienPrix: x.ancienPrix.trim(), disponible: x.disponible,
            stock: x.stock.trim() === x.stockInitial ? undefined : x.stock, photo: x.photo,
          })),
        });
        if (r && !r.ok) {
          setErreurs(r.erreurs);
          const champ = formulaire.current?.elements.namedItem(Object.keys(r.erreurs)[0]);
          if (champ instanceof HTMLElement) champ.focus();
        }
      } catch (erreur) {
        // La redirection après succès passe aussi par ici : on la laisse agir.
        if (erreur instanceof Error && "digest" in erreur && String(erreur.digest).startsWith("NEXT_REDIRECT")) throw erreur;
        setErreurs({ general: "Le produit n’a pas été enregistré. Vérifiez votre connexion et réessayez." });
      }
    });
  }

  async function choisirPhoto(cle: number, champ: string, fichier: File | undefined) {
    if (!fichier) return;
    try {
      regler(cle, { photo: await reduirePhoto(fichier) });
      setErreurs((e) => Object.fromEntries(Object.entries(e).filter(([nom]) => nom !== champ)));
    } catch (erreur) {
      setErreurs((e) => ({ ...e, [champ]: erreur instanceof Error ? erreur.message : "Photo illisible." }));
    }
  }

  return (
    <form ref={formulaire} onSubmit={envoyer} noValidate className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[1.7fr_1fr]">
      <div className="space-y-5">
        <Texte nom="nom" libelle="Nom du produit" defaultValue={p?.nom} onChange={suivre("nom")} erreur={erreurs.nom} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Texte nom="marque" libelle="Marque" defaultValue={p?.marque} onChange={suivre("marque")} list="marques" autoComplete="off" erreur={erreurs.marque} />
          <datalist id="marques">{marques.map((m) => <option key={m} value={m} />)}</datalist>
          <Selection nom="rayonId" libelle="Rayon" value={rayonId} onChange={(e) => setRayonId(Number(e.target.value))} erreur={erreurs.rayonId}>
            {rayons.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
          </Selection>
          <Selection key={rayonId} nom="sousRayon" libelle="Sous-rayon" defaultValue={rayonId === p?.rayonId ? p.sousRayon ?? "" : ""}>
            <option value="">Aucun</option>
            {sousRayons.map((s) => <option key={s}>{s}</option>)}
          </Selection>
        </div>
        <fieldset className="border-t border-trait pt-5">
          <legend className="sr-only">Tailles, prix et stock</legend>
          <h2 className="text-lg">Tailles, prix et stock</h2>
          <p className="text-xs text-doux">Chaque taille a son prix, sa quantité et sa photo. Le client choisit la sienne sur la fiche.</p>
          <ul className="mt-3 space-y-4">
            {tailles.map((t, i) => {
              const champ = (nom: string) => `tailles.${i}.${nom}`;
              const photo = adresse(t);
              return (
                <li key={t.cle} className="grid gap-4 rounded-lg border border-tablette p-4 sm:grid-cols-[8rem_1fr]">
                  <div className="flex items-end gap-4 sm:block">
                    <div className="flex h-32 w-28 shrink-0 items-end justify-center border-b-4 border-tablette bg-brume pt-2 sm:w-full">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt={`Photo ${t.contenance}`.trim()} className="packshot mix-blend-multiply" />
                      ) : (
                        <Packshot {...apercu} contenance={t.contenance} />
                      )}
                    </div>
                    <div>
                      <label className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-vert underline underline-offset-4 focus-within:outline-2 focus-within:outline-vert">
                        {photo ? "Changer la photo" : "Ajouter une photo"}
                        <input type="file" name={champ("photo")} accept="image/*" className="sr-only" onChange={(e) => { void choisirPhoto(t.cle, champ("photo"), e.target.files?.[0]); e.target.value = ""; }} />
                      </label>
                      {photo && <button type="button" onClick={() => regler(t.cle, { photo: t.imageId ? null : undefined })} className="block min-h-9 text-xs text-doux hover:underline">Retirer la photo</button>}
                    </div>
                  </div>
                  <div>
                    <div className="grid grid-cols-2 items-start gap-x-4 gap-y-3">
                      <Texte nom={champ("contenance")} libelle="Taille" placeholder="40 ml" value={t.contenance} onChange={(e) => regler(t.cle, { contenance: e.target.value })} erreur={erreurs[champ("contenance")]} />
                      <Texte nom={champ("stock")} libelle="Quantité" inputMode="numeric" value={t.stock} onChange={(e) => regler(t.cle, { stock: e.target.value })} erreur={erreurs[champ("stock")]} />
                      <Texte nom={champ("prix")} libelle="Prix (DH)" inputMode="decimal" placeholder="179" value={t.prix} onChange={(e) => regler(t.cle, { prix: e.target.value })} erreur={erreurs[champ("prix")]} />
                      <Texte nom={champ("ancienPrix")} libelle="Prix barré (DH)" inputMode="decimal" value={t.ancienPrix} onChange={(e) => regler(t.cle, { ancienPrix: e.target.value })} erreur={erreurs[champ("ancienPrix")]} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-start justify-between gap-x-6">
                      {t.stock.trim() === "" ? (
                        <Case nom={champ("disponible")} libelle="En stock" aide="Quantité vide : le stock n’est pas suivi." checked={t.disponible} onChange={(e) => regler(t.cle, { disponible: e.target.checked })} />
                      ) : (
                        <p className="py-2.5 text-xs text-doux">La quantité baisse à chaque commande.</p>
                      )}
                      {tailles.length > 1 && <button type="button" onClick={() => retirerTaille(t)} className="min-h-11 text-sm text-erreur hover:underline">Retirer cette taille</button>}
                    </div>
                    {erreurs[champ("photo")] && <p role="alert" className="mt-1.5 text-sm text-erreur">{erreurs[champ("photo")]}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          {tailles.length < TAILLES_MAX && <button type="button" onClick={ajouterTaille} className="bouton bouton-clair mt-4">Ajouter une taille</button>}
        </fieldset>
        <Texte nom="resume" libelle="Résumé" aide="Une phrase, affichée en haut de la fiche." maxLength={200} defaultValue={p?.resume} erreur={erreurs.resume} />
        <TexteLong nom="description" libelle="Description" rows={5} defaultValue={p?.description} erreur={erreurs.description} />
        <TexteLong nom="utilisation" libelle="Conseils d’utilisation" defaultValue={p?.utilisation} erreur={erreurs.utilisation} />
        <fieldset>
          <legend className="text-sm font-bold">Répond à quels besoins ?</legend>
          <div className="mt-1 grid sm:grid-cols-2">
            {BESOINS.map((b) => <Case key={b.slug} nom="besoins" value={b.slug} libelle={b.nom} defaultChecked={p?.besoins.includes(b.slug)} />)}
          </div>
        </fieldset>
      </div>

      <div className="space-y-7">
        {sansPhoto && (
          <Groupe nom="forme" libelle="Dessin provisoire" aide="Affiché tant que le produit n’a pas de photo.">
            <div className="grid grid-cols-2 gap-3">
              <select id="c-forme" value={apercu.forme} onChange={suivre("forme")} className="champ">
                {Object.entries(FORMES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
              <select aria-label="Couleur du dessin" value={apercu.teinte} onChange={suivre("teinte")} className="champ">
                {Object.entries(TEINTES).map(([v, { nom }]) => <option key={v} value={v}>{nom}</option>)}
              </select>
            </div>
          </Groupe>
        )}
        <div className={sansPhoto ? "border-t border-trait pt-4" : ""}>
          <Case nom="publie" libelle="Visible sur le site" defaultChecked={p?.publie ?? true} />
          <Case nom="vedette" libelle="Mettre en avant" aide="Affiché en premier dans son rayon et sur l’accueil." defaultChecked={p?.vedette ?? false} />
        </div>
        <p role="alert" className="text-sm text-erreur empty:hidden">{erreurs.general ?? (Object.keys(erreurs).length > 0 ? "Certains champs sont à corriger." : "")}</p>
        <div className="space-y-2">
          <button type="submit" disabled={envoi} className="bouton w-full">{envoi ? "Enregistrement…" : p ? "Enregistrer" : "Ajouter le produit"}</button>
          <Link href="/admin/produits" className="flex min-h-11 items-center justify-center text-sm font-bold text-vert hover:underline">Annuler</Link>
          {p && (
            <button type="button" disabled={envoi} className="min-h-11 w-full text-sm text-erreur hover:underline" onClick={() => { if (confirm(`Supprimer définitivement « ${p.nom} »${p.tailles.length > 1 ? ` et ses ${p.tailles.length} tailles` : ""} ? Pour le cacher un temps, décochez plutôt « Visible sur le site ».`)) demarrer(() => supprimerProduit(p.tailles.map((t) => t.id))); }}>
              Supprimer ce produit
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
