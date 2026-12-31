"use client";

import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Case, Selection, Texte, TexteLong } from "@/components/admin/champs";
import { Packshot } from "@/components/packshot";
import { BESOINS } from "@/lib/besoins";
import { FORMES, TEINTES } from "@/lib/packshot";
import { enregistrerProduit, supprimerProduit } from "../actions";
import { reduirePhoto, type Photo } from "./reduire-photo";

export type ProduitModifiable = {
  id: number; slug: string; nom: string; marque: string; contenance: string; rayonId: number; sousRayon: string | null; besoins: string[];
  prix: number; ancienPrix: number | null; disponible: boolean; stock: number | null; publie: boolean; vedette: boolean;
  resume: string; description: string; utilisation: string; forme: string; teinte: string; imageId: string | null;
};
type Props = { produit?: ProduitModifiable; rayons: { id: number; nom: string; sousRayons: string[] }[]; marques: string[] };

const enSaisie = (centimes?: number | null) => (centimes ? (centimes / 100).toFixed(centimes % 100 ? 2 : 0).replace(".", ",") : "");

export function FormulaireProduit({ produit: p, rayons, marques }: Props) {
  const formulaire = useRef<HTMLFormElement>(null);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [rayonId, setRayonId] = useState(p?.rayonId ?? rayons[0]?.id ?? 0);
  const [photo, setPhoto] = useState<Photo | null | undefined>(undefined);
  const [apercu, setApercu] = useState({ forme: p?.forme ?? "flacon", teinte: p?.teinte ?? "vert", marque: p?.marque ?? "", nom: p?.nom ?? "", contenance: p?.contenance ?? "" });
  const [stock, setStock] = useState(p?.stock?.toString() ?? "");
  const [envoi, demarrer] = useTransition();
  const adressePhoto = photo ? photo.grande : photo === undefined && p?.imageId ? `/images/${p.imageId}/grande` : null;
  const sousRayons = rayons.find((r) => r.id === rayonId)?.sousRayons ?? [];
  const suivre = (cle: keyof typeof apercu) => (e: { target: { value: string } }) => setApercu((a) => ({ ...a, [cle]: e.target.value }));

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = (nom: string) => String(f.get(nom) ?? "");
    setErreurs({});
    demarrer(async () => {
      try {
        const r = await enregistrerProduit(p?.id ?? null, {
          nom: t("nom"), marque: t("marque"), contenance: t("contenance"), rayonId, sousRayon: t("sousRayon"),
          besoins: f.getAll("besoins").map(String), prix: t("prix"), ancienPrix: t("ancienPrix").trim(),
          disponible: f.has("disponible"), stock: t("stock"), publie: f.has("publie"), vedette: f.has("vedette"),
          resume: t("resume"), description: t("description"), utilisation: t("utilisation"),
          forme: apercu.forme, teinte: apercu.teinte, photo,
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

  async function choisirPhoto(fichier: File | undefined) {
    if (!fichier) return;
    try {
      setPhoto(await reduirePhoto(fichier));
      setErreurs((e) => Object.fromEntries(Object.entries(e).filter(([champ]) => champ !== "photo")));
    } catch (erreur) {
      setErreurs((e) => ({ ...e, photo: erreur instanceof Error ? erreur.message : "Photo illisible." }));
    }
  }

  return (
    <form ref={formulaire} onSubmit={envoyer} noValidate className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[1.7fr_1fr]">
      <div className="space-y-5">
        <Texte nom="nom" libelle="Nom du produit" defaultValue={p?.nom} onChange={suivre("nom")} erreur={erreurs.nom} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Texte nom="marque" libelle="Marque" defaultValue={p?.marque} onChange={suivre("marque")} list="marques" autoComplete="off" erreur={erreurs.marque} />
          <datalist id="marques">{marques.map((m) => <option key={m} value={m} />)}</datalist>
          <Texte nom="contenance" libelle="Contenance" placeholder="40 ml" defaultValue={p?.contenance} onChange={suivre("contenance")} erreur={erreurs.contenance} />
          <Texte nom="prix" libelle="Prix (DH)" inputMode="decimal" placeholder="179" defaultValue={enSaisie(p?.prix)} erreur={erreurs.prix} />
          <Texte nom="ancienPrix" libelle="Ancien prix (DH), si promotion" inputMode="decimal" defaultValue={enSaisie(p?.ancienPrix)} erreur={erreurs.ancienPrix} />
          <Selection nom="rayonId" libelle="Rayon" value={rayonId} onChange={(e) => setRayonId(Number(e.target.value))} erreur={erreurs.rayonId}>
            {rayons.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
          </Selection>
          <Selection key={rayonId} nom="sousRayon" libelle="Sous-rayon" defaultValue={rayonId === p?.rayonId ? p.sousRayon ?? "" : ""}>
            <option value="">Aucun</option>
            {sousRayons.map((s) => <option key={s}>{s}</option>)}
          </Selection>
        </div>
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
        <div>
          <p className="text-sm font-bold">Photo</p>
          <div className="mt-1.5 flex h-64 items-end justify-center border-b-8 border-tablette bg-brume pt-4">
            {adressePhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={adressePhoto} alt="Photo du produit" className="packshot mix-blend-multiply" />
            ) : (
              <Packshot {...apercu} />
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5">
            <label className="bouton bouton-clair min-h-11 cursor-pointer px-4 text-sm focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-vert">
              {adressePhoto ? "Changer la photo" : "Ajouter une photo"}
              <input type="file" name="photo" accept="image/*" className="sr-only" onChange={(e) => { void choisirPhoto(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {adressePhoto && <button type="button" onClick={() => setPhoto(p?.imageId ? null : undefined)} className="min-h-11 text-sm text-doux hover:underline">Retirer</button>}
          </div>
          <p className="mt-2 text-xs text-doux">Idéalement sur fond blanc. La photo est réduite automatiquement.</p>
          {erreurs.photo && <p role="alert" className="mt-1.5 text-sm text-erreur">{erreurs.photo}</p>}
          {!adressePhoto && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Selection nom="forme" libelle="Dessin provisoire" value={apercu.forme} onChange={suivre("forme")}>
                {Object.entries(FORMES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </Selection>
              <Selection nom="teinte" libelle="Couleur" value={apercu.teinte} onChange={suivre("teinte")}>
                {Object.entries(TEINTES).map(([v, { nom }]) => <option key={v} value={v}>{nom}</option>)}
              </Selection>
            </div>
          )}
        </div>
        <div className="border-t border-trait pt-4">
          <Texte nom="stock" libelle="Quantité en stock" aide="Elle baisse à chaque commande. Laissez vide pour ne pas la suivre." inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} erreur={erreurs.stock} className="mb-3" />
          {stock.trim() === "" && <Case nom="disponible" libelle="En stock" aide="Sinon, la fiche reste visible avec la mention « Épuisé »." defaultChecked={p?.disponible ?? true} />}
          <Case nom="publie" libelle="Visible sur le site" defaultChecked={p?.publie ?? true} />
          <Case nom="vedette" libelle="Mettre en avant" aide="Affiché en premier dans son rayon et sur l’accueil." defaultChecked={p?.vedette ?? false} />
        </div>
        <p role="alert" className="text-sm text-erreur empty:hidden">{erreurs.general ?? (Object.keys(erreurs).length > 0 ? "Certains champs sont à corriger." : "")}</p>
        <div className="space-y-2">
          <button type="submit" disabled={envoi} className="bouton w-full">{envoi ? "Enregistrement…" : p ? "Enregistrer" : "Ajouter le produit"}</button>
          <Link href="/admin/produits" className="flex min-h-11 items-center justify-center text-sm font-bold text-vert hover:underline">Annuler</Link>
          {p && (
            <button type="button" disabled={envoi} className="min-h-11 w-full text-sm text-erreur hover:underline" onClick={() => { if (confirm(`Supprimer définitivement « ${p.nom} » ? Pour le cacher un temps, décochez plutôt « Visible sur le site ».`)) demarrer(() => supprimerProduit(p.id)); }}>
              Supprimer ce produit
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
