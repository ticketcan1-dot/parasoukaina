import { describe, expect, it } from "vitest";
import { avecTailles, parTaille, unParProduit } from "@/lib/tailles";
import { formaterPrix, lirePrix, remise } from "@/lib/prix";
import { chercher, normaliser, slugifier } from "@/lib/recherche";
import { lienWhatsApp, messageCommande, normaliserTelephone } from "@/lib/whatsapp";
import { schemaCommande, totalCommande } from "@/lib/commande";
import { decaler, jourDe } from "@/lib/dates";
import { fraisPour } from "@/lib/reglages";
import { lireSousRayons, renommages } from "@/lib/rayons";
import { schemaProduit } from "@/lib/produit-form";

const espacesSimples = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("prix", () => {
  it("affiche un prix rond sans décimales", () => {
    expect(espacesSimples(formaterPrix(17900))).toBe("179 DH");
  });
  it("affiche les centimes quand il y en a", () => {
    expect(espacesSimples(formaterPrix(49350))).toBe("493,50 DH");
  });
  it("sépare les milliers", () => {
    expect(espacesSimples(formaterPrix(125000))).toBe("1 250 DH");
  });
  it("calcule la remise en pourcentage", () => {
    expect(remise(17900, 26900)).toBe(33);
  });
  it("ignore un ancien prix absent ou inférieur au prix actuel", () => {
    expect(remise(17900, null)).toBeNull();
    expect(remise(17900, 17900)).toBeNull();
    expect(remise(17900, 15000)).toBeNull();
  });
  it("lit un prix saisi avec une virgule ou un point", () => {
    expect(lirePrix("179")).toBe(17900);
    expect(lirePrix("493,50")).toBe(49350);
    expect(lirePrix(" 1 250.5 ")).toBe(125050);
  });
  it("refuse une saisie qui n'est pas un prix", () => {
    expect(lirePrix("")).toBeNull();
    expect(lirePrix("abc")).toBeNull();
    expect(lirePrix("-5")).toBeNull();
    expect(lirePrix("12,345")).toBeNull();
  });
});

describe("recherche", () => {
  const produits = [
    { id: 1, nom: "Cicalfate+ Crème réparatrice", marque: "Avène", contenance: "40 ml", rayon: "Corps" },
    { id: 2, nom: "Crème lavante hydratante", marque: "CeraVe", contenance: "236 ml", rayon: "Visage" },
    { id: 3, nom: "Shampoing à la mangue", marque: "Klorane", contenance: "400 ml", rayon: "Cheveux" },
  ];
  it("ignore les accents et la casse", () => {
    expect(chercher(produits, "avene").map((p) => p.id)).toEqual([1]);
    expect(chercher(produits, "CRÈME").map((p) => p.id).sort()).toEqual([1, 2]);
  });
  it("exige tous les mots, dans n'importe quel ordre", () => {
    expect(chercher(produits, "creme cerave").map((p) => p.id)).toEqual([2]);
    expect(chercher(produits, "creme klorane")).toEqual([]);
  });
  it("accepte shampoing et shampooing", () => {
    expect(chercher(produits, "shampooing").map((p) => p.id)).toEqual([3]);
  });
  it("tolère une petite faute de frappe", () => {
    expect(chercher(produits, "klorame").map((p) => p.id)).toEqual([3]);
  });
  it("ne renvoie rien pour une recherche vide", () => {
    expect(chercher(produits, "   ")).toEqual([]);
  });
  it("normalise et fabrique des adresses lisibles", () => {
    expect(normaliser("Crème  Été")).toBe("creme ete");
    expect(slugifier("Avène Cicalfate+ 40 ml")).toBe("avene-cicalfate-40-ml");
  });
});

describe("whatsapp", () => {
  it("met un numéro marocain au format international", () => {
    expect(normaliserTelephone("0612-345678")).toBe("212612345678");
    expect(normaliserTelephone("+212 612-345678")).toBe("212612345678");
    expect(normaliserTelephone("00212612345678")).toBe("212612345678");
  });
  it("prépare un message complet et lisible", () => {
    const message = espacesSimples(
      messageCommande({
        reference: "NA-7K2M",
        nom: "Salma B.",
        telephone: "0612345678",
        mode: "livraison",
        frais: 2500,
        ville: "Rabat",
        adresse: "12 rue des Orangers",
        note: "Appeler avant",
        lignes: [
          { nom: "Cicalfate+ 40 ml", marque: "Avène", prix: 11500, quantite: 2 },
          { nom: "Crème lavante 236 ml", marque: "CeraVe", prix: 10900, quantite: 1 },
        ],
      }),
    );
    expect(message).toContain("NA-7K2M");
    expect(message).toContain("2 x Avène Cicalfate+ 40 ml : 230 DH");
    expect(message).toContain("Total : 364 DH");
    expect(message).toContain("Adresse : 12 rue des Orangers, Rabat");
    expect(message).toContain("Appeler avant");
  });
  it("n'affiche pas d'adresse pour un retrait", () => {
    const message = messageCommande({
      reference: "NA-1", nom: "Ali", telephone: "0612345678", mode: "retrait",
      lignes: [{ nom: "X", marque: "Y", prix: 100, quantite: 1 }],
    });
    expect(message).toContain("Retrait à la parapharmacie");
    expect(message).not.toContain("Livraison :");
  });
  it("ne fabrique pas de lien sans numéro", () => {
    expect(lienWhatsApp("", "Bonjour")).toBe("");
  });
  it("encode le lien", () => {
    expect(lienWhatsApp("+212 612-345678", "Bonjour & merci")).toBe(
      "https://wa.me/212612345678?text=Bonjour%20%26%20merci",
    );
  });
});

describe("commande", () => {
  const valide = {
    nom: "Salma Bennani", telephone: "06 12 34 56 78", mode: "retrait",
    lignes: [{ id: 1, quantite: 2 }],
  };
  it("accepte une commande en retrait sans adresse", () => {
    expect(schemaCommande.safeParse(valide).success).toBe(true);
  });
  it("exige la ville et l'adresse pour une livraison", () => {
    const r = schemaCommande.safeParse({ ...valide, mode: "livraison" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues.map((i) => i.path[0]).sort()).toEqual(["adresse", "ville"]);
    }
  });
  it("refuse un téléphone invalide, un panier vide et des quantités absurdes", () => {
    expect(schemaCommande.safeParse({ ...valide, telephone: "123" }).success).toBe(false);
    expect(schemaCommande.safeParse({ ...valide, lignes: [] }).success).toBe(false);
    expect(schemaCommande.safeParse({ ...valide, lignes: [{ id: 1, quantite: 0 }] }).success).toBe(false);
    expect(schemaCommande.safeParse({ ...valide, lignes: [{ id: 1, quantite: 1000 }] }).success).toBe(false);
  });
  it("accepte un numéro étranger", () => {
    expect(schemaCommande.safeParse({ ...valide, telephone: "+33 6 12 34 56 78" }).success).toBe(true);
  });
  it("calcule le total", () => {
    expect(totalCommande([{ prix: 11500, quantite: 2 }, { prix: 10900, quantite: 1 }])).toBe(33900);
  });
});

describe("livraison", () => {
  it("offre la livraison à partir du montant choisi", () => {
    const tarifs = { fraisLivraison: 2500, livraisonGratuiteDes: 30000 };
    expect(fraisPour(tarifs, 29999)).toBe(2500);
    expect(fraisPour(tarifs, 30000)).toBe(0);
    expect(fraisPour({ fraisLivraison: null, livraisonGratuiteDes: null }, 99999)).toBeNull();
  });
  it("compte les jours à l'heure du Maroc", () => {
    // Le Maroc était à UTC+1 en juin 2026.
    expect(jourDe(new Date("2026-06-30T23:30:00Z"))).toBe("2026-07-01");
    expect(decaler("2026-12-31", 1)).toBe("2027-01-01");
    expect(decaler("2028-03-01", -1)).toBe("2028-02-29");
  });
});

describe("sous-rayons", () => {
  it("lit une ligne par sous-rayon, sans doublon ni ligne vide", () => {
    expect(lireSousRayons(" Bain \n\nChange\nBain")).toEqual(["Bain", "Change"]);
  });
  it("reconnaît un renommage", () => {
    expect(renommages(["Bain", "Change"], ["Bain et douche", "Change"])).toEqual([["Bain", "Bain et douche"]]);
  });
  it("ne confond pas un changement d'ordre, un ajout ou un retrait avec un renommage", () => {
    expect(renommages(["Bain", "Change"], ["Change", "Bain"])).toEqual([]);
    expect(renommages(["Bain"], ["Bain", "Change"])).toEqual([]);
    expect(renommages(["Bain", "Change"], ["Change"])).toEqual([]);
  });
});

describe("fiche produit", () => {
  const taille = { id: null, contenance: "40 ml", prix: "115", ancienPrix: "", disponible: true, stock: "" };
  const fiche = (...tailles: object[]) => ({
    nom: "Baume", marque: "Avène", rayonId: "1", sousRayon: "", besoins: ["peau-seche", "inconnu"], publie: true, vedette: false,
    resume: "", description: "", utilisation: "", forme: "tube", teinte: "vert", tailles: tailles.map((t) => ({ ...taille, ...t })),
  });
  const valide = (...tailles: object[]) => schemaProduit.safeParse(fiche(...tailles)).success;
  const lue = (t: object) => schemaProduit.parse(fiche(t)).tailles[0];
  it("convertit la saisie", () => {
    expect(schemaProduit.parse(fiche({}))).toMatchObject({ rayonId: 1, sousRayon: null, besoins: ["peau-seche"], tailles: [{ prix: 11500, ancienPrix: null }] });
  });
  it("lit la quantité en stock : vide si elle n'est pas suivie, absente si elle n'a pas changé", () => {
    expect(lue({}).stock).toBeNull();
    expect(lue({ stock: "0" }).stock).toBe(0);
    expect(lue({ stock: undefined }).stock).toBeUndefined();
    expect(valide({ stock: "-3" })).toBe(false);
  });
  it("refuse un ancien prix plus bas et un prix vide", () => {
    expect(valide({ ancienPrix: "100" })).toBe(false);
    expect(valide({ prix: "" })).toBe(false);
  });
  it("n'accepte que de vraies images en guise de photo", () => {
    const svg = "data:image/svg+xml;base64,PHN2Zz4=";
    const webp = "data:image/webp;base64,UklGRg==";
    expect(valide({ photo: { grande: svg, vignette: svg } })).toBe(false);
    expect(valide({ photo: { grande: webp, vignette: webp } })).toBe(true);
  });
  it("accepte plusieurs tailles au même prix, mais chacune nommée et une seule fois", () => {
    expect(valide({}, { contenance: "100 ml" })).toBe(true);
    expect(valide({ contenance: "" })).toBe(true);
    expect(valide({}, { contenance: "" })).toBe(false);
    expect(valide({}, { contenance: "40 ML" })).toBe(false);
    expect(valide()).toBe(false);
  });
});

describe("tailles", () => {
  const article = (id: number, nom: string, contenance: string, prix: number, imageId: string | null = null) =>
    ({ id, slug: `a${id}`, marque: "CeraVe", nom, contenance, prix, ancienPrix: null, disponible: true, stock: null, imageId });
  const liste = avecTailles([article(1, "Baume", "1 L", 300), article(2, "Baume", "50 ml", 55, "photo"), article(3, "baume ", "177 ml", 91), article(4, "Lait", "236 ml", 117)]);
  it("regroupe les articles de même marque et de même nom, du plus petit au plus grand", () => {
    expect(liste[0].tailles.map((t) => t.contenance)).toEqual(["50 ml", "177 ml", "1 L"]);
    expect(liste[3].tailles).toEqual([]);
  });
  it("prête la photo d'une autre taille", () => {
    expect(liste.map((a) => a.imageId)).toEqual(["photo", "photo", "photo", null]);
  });
  it("ne montre qu'une carte par produit", () => {
    expect(unParProduit(liste).map((a) => a.id)).toEqual([1, 4]);
  });
  it("range les tailles sans nombre à la fin", () => {
    expect(["Grand", "1,5 L", "200 ml"].map((contenance) => ({ contenance })).sort(parTaille).map((t) => t.contenance)).toEqual(["200 ml", "1,5 L", "Grand"]);
  });
});
