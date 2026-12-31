/** Assemble supabase/installation.sql : la structure, puis le catalogue de démonstration si la base est vide. */
import { readFileSync, writeFileSync } from "node:fs";
import { PRODUITS_DEMO, RAYONS_DEMO } from "../src/db/demo";
import { slugifier } from "../src/lib/recherche";
import { REGLAGES_PAR_DEFAUT } from "../src/lib/reglages";

const rayons = RAYONS_DEMO.map((r, position) => ({ slug: r.slug, nom: r.nom, description: r.description, sous_rayons: r.sousRayons, position }));
const produits = PRODUITS_DEMO.map((p) => ({
  slug: slugifier(`${p.marque} ${p.nom} ${p.contenance}`), nom: p.nom, marque: p.marque, contenance: p.contenance, rayon: p.rayon, sous_rayon: p.sousRayon,
  besoins: p.besoins, prix: p.prix, ancien_prix: p.ancienPrix, disponible: p.disponible, vedette: p.vedette,
  resume: p.resume, description: p.description, utilisation: p.utilisation, forme: p.forme, teinte: p.teinte,
}));
const lignes = (liste: object[]) => `[\n${liste.map((l) => JSON.stringify(l)).join(",\n")}\n]`;

const demo = `
-- ---------- Réglages et catalogue de démonstration (ajoutés une seule fois, si la base est vide)

insert into public.reglages (id, valeurs) values (1, $json$${JSON.stringify(REGLAGES_PAR_DEFAUT)}$json$) on conflict (id) do nothing;

do $installation$
begin
  if exists (select 1 from public.rayons) then return; end if;
  insert into public.rayons (slug, nom, description, sous_rayons, position)
  select r.slug, r.nom, r.description, r.sous_rayons, r.position
  from jsonb_to_recordset($json$${lignes(rayons)}$json$) as r(slug text, nom text, description text, sous_rayons text[], position integer);

  insert into public.produits (slug, nom, marque, contenance, rayon_id, sous_rayon, besoins, prix, ancien_prix, disponible, vedette, resume, description, utilisation, forme, teinte)
  select p.slug, p.nom, p.marque, p.contenance, r.id, p.sous_rayon, p.besoins, p.prix, p.ancien_prix, p.disponible, p.vedette, p.resume, p.description, p.utilisation, p.forme, p.teinte
  from jsonb_to_recordset($json$${lignes(produits)}$json$) as p(slug text, nom text, marque text, contenance text, rayon text, sous_rayon text, besoins text[], prix integer, ancien_prix integer, disponible boolean, vedette boolean, resume text, description text, utilisation text, forme text, teinte text)
  join public.rayons r on r.slug = p.rayon;
end $installation$;

-- Rend les nouvelles tables visibles tout de suite par le site.
notify pgrst, 'reload schema';
`;
writeFileSync("supabase/installation.sql", readFileSync("supabase/structure.sql", "utf8") + demo);
console.log("supabase/installation.sql à jour");
