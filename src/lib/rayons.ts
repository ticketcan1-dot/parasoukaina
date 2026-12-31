export const lireSousRayons = (saisie: string): string[] => [
  ...new Set(saisie.split("\n").map((l) => l.trim().slice(0, 60)).filter(Boolean)),
];

/**
 * Un sous-rayon modifié sur place est un renommage : ses produits le suivent.
 * Renvoie les paires [ancien nom, nouveau nom].
 */
export function renommages(anciens: string[], nouveaux: string[]): [string, string][] {
  if (anciens.length !== nouveaux.length) return [];
  return anciens.flatMap((ancien, i): [string, string][] =>
    ancien !== nouveaux[i] && !nouveaux.includes(ancien) && !anciens.includes(nouveaux[i]) ? [[ancien, nouveaux[i]]] : [],
  );
}
