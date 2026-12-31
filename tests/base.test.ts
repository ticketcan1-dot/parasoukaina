import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PRODUITS_DEMO, RAYONS_DEMO } from "@/db/demo";
import { BESOINS } from "@/lib/besoins";
import { slugifier } from "@/lib/recherche";

const sql = readFileSync("supabase/installation.sql", "utf8");
const db = new PGlite();

/** Reproduit les rôles et la fonction auth.jwt() fournis par Supabase. */
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; grant usage on schema auth, public to anon, authenticated, service_role;
  create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
  -- Supabase ouvre par défaut toute nouvelle table à ces rôles : l'installation doit refermer ces droits.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

async function en<T = Record<string, unknown>>(role: "anon" | "client" | "admin", requete: string, valeurs: unknown[] = []): Promise<T[]> {
  await db.exec(`set role ${role === "anon" ? "anon" : "authenticated"}`);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(role === "admin" ? { app_metadata: { role: "admin" } } : { user_metadata: { role: "admin" } })]);
  try {
    return (await db.query<T>(requete, valeurs)).rows;
  } finally {
    await db.exec("reset role");
  }
}

const CLIENT = { nom: "Salma B.", telephone: "06 12 34 56 78", mode: "livraison", ville: "Marrakech", adresse: "12 rue des Orangers" };
type Reponse = { ok: boolean; reference: string; total: number; frais: number | null; sousTotal: number; erreurs?: Record<string, string>; manque?: { id: number; reste: number }[] };

async function commander(articles: { id: number; quantite: number }[], client: object = {}, visiteur = "") {
  const [{ r }] = await en<{ r: Reponse }>("anon", "select public.passer_commande($1, $2, $3) as r", [{ ...CLIENT, ...client }, JSON.stringify(articles), visiteur]);
  return r;
}
const stock = async (id: number) => (await db.query<{ stock: number; disponible: boolean }>("select stock, disponible from produits where id = $1", [id])).rows[0];

describe("base de données", () => {
  beforeAll(async () => {
    await db.exec(SUPABASE);
    await db.exec(sql);
  }, 60_000);
  beforeEach(async () => {
    await db.exec("delete from commandes; delete from tentatives; update produits set stock = null, disponible = true, publie = true; update produits set stock = 5 where id = 1");
    await db.exec(`update reglages set valeurs = valeurs || '{"fraisLivraison": null, "livraisonGratuiteDes": null, "livraisonActive": true}'`);
  });

  it("s'installe deux fois sans doubler le catalogue", async () => {
    await db.exec(sql);
    expect((await en("anon", "select id from produits")).length).toBe(PRODUITS_DEMO.length);
    expect((await en("anon", "select id from rayons")).length).toBe(RAYONS_DEMO.length);
  });

  it("est à jour avec la structure et le catalogue de démonstration", () => {
    expect(sql.startsWith(readFileSync("supabase/structure.sql", "utf8"))).toBe(true);
    for (const p of PRODUITS_DEMO) expect(sql).toContain(`"slug":"${slugifier(`${p.marque} ${p.nom} ${p.contenance}`)}"`);
  });

  it("range chaque produit dans un sous-rayon et des besoins existants", () => {
    const besoins = new Set<string>(BESOINS.map((b) => b.slug));
    for (const p of PRODUITS_DEMO) {
      expect(RAYONS_DEMO.find((r) => r.slug === p.rayon)?.sousRayons, p.nom).toContain(p.sousRayon);
      for (const b of p.besoins) expect(besoins.has(b), b).toBe(true);
      if (p.ancienPrix) expect(p.ancienPrix, p.nom).toBeGreaterThan(p.prix);
    }
  });

  it("enregistre une commande au prix de la base et baisse le stock", async () => {
    const [{ prix }] = await en<{ prix: number }>("anon", "select prix from produits where id = 1");
    const r = await commander([{ id: 1, quantite: 2 }]);
    expect(r).toMatchObject({ ok: true, sousTotal: prix * 2, frais: null, total: prix * 2 });
    expect(r.reference).toMatch(/^NA-[2-9B-Z]{5}$/);
    expect(await stock(1)).toEqual({ stock: 3, disponible: true });
  });

  it("applique les frais de livraison, l'offre et le retrait", async () => {
    await db.exec(`update reglages set valeurs = valeurs || '{"fraisLivraison": 2500, "livraisonGratuiteDes": 1000000}'`);
    expect((await commander([{ id: 2, quantite: 1 }])).frais).toBe(2500);
    expect((await commander([{ id: 2, quantite: 1 }], { mode: "retrait" })).frais).toBe(0);
    await db.exec(`update reglages set valeurs = valeurs || '{"livraisonGratuiteDes": 100}'`);
    expect((await commander([{ id: 2, quantite: 1 }])).frais).toBe(0);
  });

  it("refuse ce qui manque en stock, y compris en double dans le panier", async () => {
    expect(await commander([{ id: 1, quantite: 3 }, { id: 1, quantite: 3 }])).toEqual({ ok: false, manque: [{ id: 1, reste: 5 }] });
    await db.exec("update produits set publie = false where id = 3");
    expect((await commander([{ id: 3, quantite: 1 }])).manque).toEqual([{ id: 3, reste: 0 }]);
    expect(await stock(1)).toEqual({ stock: 5, disponible: true });
  });

  it("refuse des coordonnées incomplètes", async () => {
    expect((await commander([{ id: 1, quantite: 1 }], { telephone: "12" })).erreurs).toHaveProperty("telephone");
    expect((await commander([{ id: 1, quantite: 1 }], { ville: "" })).erreurs).toHaveProperty("ville");
    expect((await commander([])).erreurs).toHaveProperty("lignes");
    await db.exec(`update reglages set valeurs = valeurs || '{"livraisonActive": false}'`);
    expect((await commander([{ id: 1, quantite: 1 }])).erreurs).toHaveProperty("mode");
  });

  it("freine les commandes en rafale", async () => {
    for (let i = 0; i < 6; i++) expect((await commander([{ id: 2, quantite: 1 }])).ok).toBe(true);
    expect((await commander([{ id: 2, quantite: 1 }], { telephone: "+212 612345678" })).ok).toBe(false);
    expect((await commander([{ id: 2, quantite: 1 }], { telephone: "0699999999" })).ok).toBe(true);
  });

  it("épuise le produit puis rend le stock si la commande est annulée ou supprimée", async () => {
    await commander([{ id: 1, quantite: 5 }]);
    expect(await stock(1)).toEqual({ stock: 0, disponible: false });
    await en("admin", "update commandes set statut = 'annulee'");
    expect(await stock(1)).toEqual({ stock: 5, disponible: true });
    await en("admin", "update commandes set statut = 'confirmee'");
    expect(await stock(1)).toEqual({ stock: 0, disponible: false });
    await en("admin", "delete from commandes");
    expect(await stock(1)).toEqual({ stock: 5, disponible: true });
  });

  it("ne montre les commandes et les clients qu'à l'administrateur", async () => {
    await commander([{ id: 1, quantite: 1 }]);
    for (const table of ["commandes", "clients", "ventes_par_jour"]) {
      await expect(en("anon", `select * from ${table}`)).rejects.toThrow(/permission denied/);
      expect(await en("client", `select * from ${table}`)).toEqual([]);
      expect(await en("admin", `select * from ${table}`)).toHaveLength(1);
    }
    await expect(en("client", "select * from tentatives")).rejects.toThrow(/permission denied/);
  });

  it("ne laisse personne d'autre modifier la boutique", async () => {
    await expect(en("anon", "update produits set prix = 1")).rejects.toThrow(/permission denied/);
    expect(await en("client", "update produits set prix = 1 returning id")).toEqual([]);
    await expect(en("client", "insert into rayons (slug, nom) values ('x', 'X')")).rejects.toThrow(/row-level security/);
    expect(await en("client", "update reglages set valeurs = '{}' returning id")).toEqual([]);
    expect(await en("client", "delete from commandes returning id")).toEqual([]);
    expect(await en("admin", "update produits set prix = 9900 where id = 2 returning id")).toHaveLength(1);
  });

  it("cache au public les produits masqués", async () => {
    await db.exec("update produits set publie = false where id = 4");
    expect(await en("anon", "select id from produits where id = 4")).toEqual([]);
    expect(await en("admin", "select id from produits where id = 4")).toHaveLength(1);
  });
});
