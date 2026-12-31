export function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .toLowerCase()
    .replace(/shampooing/g, "shampoing")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function slugifier(texte: string): string {
  return normaliser(texte).replace(/ /g, "-");
}

/** Vrai si les deux mots diffèrent d'une seule lettre (ajout, oubli ou remplacement). */
function presqueEgal(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const resteA = a.slice(i);
  const resteB = b.slice(i);
  return (
    resteA.slice(1) === resteB.slice(1) || resteA.slice(1) === resteB || resteA === resteB.slice(1)
  );
}

type Cherchable = { nom: string; marque: string; contenance: string; rayon: string };

function noteMot(mot: string, nom: string[], marque: string[], reste: string[]): number {
  if (marque.some((m) => m.startsWith(mot))) return 6;
  if (nom.some((m) => m.startsWith(mot))) return 5;
  if (mot.length >= 3 && [...nom, ...marque].some((m) => m.includes(mot))) return 3;
  if (reste.some((m) => m.startsWith(mot))) return 2;
  if (mot.length >= 5 && [...nom, ...marque].some((m) => presqueEgal(mot, m))) return 1;
  return 0;
}

/** Tous les mots doivent être trouvés. Les meilleurs résultats viennent en premier. */
export function chercher<T extends Cherchable>(produits: T[], requete: string): T[] {
  const mots = normaliser(requete).split(" ").filter(Boolean).slice(0, 8);
  if (mots.length === 0) return [];
  const resultats: { produit: T; note: number }[] = [];
  for (const produit of produits) {
    const nom = normaliser(produit.nom).split(" ");
    const marque = normaliser(produit.marque).split(" ");
    const reste = normaliser(`${produit.rayon} ${produit.contenance}`).split(" ");
    let total = 0;
    for (const mot of mots) {
      const note = noteMot(mot, nom, marque, reste);
      if (note === 0) {
        total = 0;
        break;
      }
      total += note;
    }
    if (total > 0) resultats.push({ produit, note: total });
  }
  return resultats.sort((a, b) => b.note - a.note).map((r) => r.produit);
}
