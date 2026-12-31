/** Les prix sont stockés en centimes de dirham, donc toujours en nombres entiers. */

const entier = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formaterPrix(centimes: number): string {
  const format = centimes % 100 === 0 ? entier : decimal;
  return `${format.format(centimes / 100)}\u00a0DH`;
}

/** Remise en pourcentage, ou null s'il n'y a pas de vraie baisse de prix. */
export function remise(prix: number, ancienPrix: number | null | undefined): number | null {
  if (!ancienPrix || ancienPrix <= prix) return null;
  return Math.max(1, Math.round((1 - prix / ancienPrix) * 100));
}

/** Lit un prix saisi à la main (« 179 », « 493,50 ») et le convertit en centimes. */
export function lirePrix(saisie: string): number | null {
  const net = saisie.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(net)) return null;
  return Math.round(Number(net) * 100);
}
