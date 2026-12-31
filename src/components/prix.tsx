import { formaterPrix, remise } from "@/lib/prix";

type Props = { prix: number; ancienPrix: number | null; grand?: boolean; aPartirDe?: boolean };

export function Prix({ prix, ancienPrix, grand = false, aPartirDe = false }: Props) {
  const baisse = remise(prix, ancienPrix);
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${grand ? "text-2xl" : "text-base"}`}>
      <span className="font-extrabold text-vert">{aPartirDe && <span className="text-xs font-bold">Dès </span>}{formaterPrix(prix)}</span>
      {baisse && ancienPrix && (
        <>
          <s className={`text-doux ${grand ? "text-lg" : "text-xs"}`}>
            <span className="sr-only">au lieu de </span>
            {formaterPrix(ancienPrix)}
          </s>
          <span className={`font-extrabold text-or ${grand ? "text-lg" : "text-xs"}`}>−{baisse}&nbsp;%</span>
        </>
      )}
    </p>
  );
}
