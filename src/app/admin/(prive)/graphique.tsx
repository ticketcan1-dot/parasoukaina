"use client";

import { useState } from "react";
import { enJourCourt, enJourLong } from "@/lib/dates";
import { formaterPrix } from "@/lib/prix";

export type JourVente = { jour: string; commandes: number; montant: number };

/** Montant commandé par jour : une seule série, une seule couleur, lecture au doigt ou à la souris. */
export function GraphiqueVentes({ jours }: { jours: JourVente[] }) {
  const [choisi, setChoisi] = useState<number | null>(null);
  const max = Math.max(...jours.map((j) => j.montant));
  // Graduation ronde juste au-dessus du maximum, 100 DH au moins : 1, 2 ou 5 fois une puissance de dix.
  const dix = 10 ** Math.floor(Math.log10(Math.max(max, 10_000)));
  const haut = [1, 2, 5, 10].map((n) => n * dix).find((v) => v >= max)!;
  const j = choisi === null ? null : jours[choisi];
  return (
    <figure>
      <figcaption className="flex min-h-7 flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-bold">Montant commandé par jour, 30 derniers jours</span>
        <span role="status" className="text-sm text-doux">
          {j ? <><span className="font-bold text-encre">{formaterPrix(j.montant)}</span>, {j.commandes} commande{j.commandes > 1 ? "s" : ""}, {enJourLong(j.jour)}</> : "Touchez une barre pour le détail"}
        </span>
      </figcaption>
      <div className="mt-3 flex gap-2">
        <div aria-hidden="true" className="flex h-48 flex-col justify-between text-right text-xs text-doux [&>span]:-translate-y-1/2 [&>span:last-child]:translate-y-1/2">
          <span>{formaterPrix(haut)}</span><span>{formaterPrix(haut / 2)}</span><span>0</span>
        </div>
        <div className="grow">
          <div className="relative flex h-48 items-end border-b border-tablette" onPointerLeave={() => setChoisi(null)}>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-trait" />
            <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-trait" />
            {jours.map((v, i) => (
              <button
                key={v.jour}
                type="button"
                aria-label={`${enJourLong(v.jour)} : ${formaterPrix(v.montant)}, ${v.commandes} commande${v.commandes > 1 ? "s" : ""}`}
                onPointerEnter={() => setChoisi(i)}
                onFocus={() => setChoisi(i)}
                onClick={() => setChoisi(i)}
                className="relative flex h-full min-w-0 flex-1 items-end justify-center px-px"
              >
                <span className={`w-full max-w-5 rounded-t ${choisi === i ? "bg-vert-fonce" : "bg-feuille"}`} style={{ height: v.montant ? `max(3px, ${(v.montant / haut) * 100}%)` : 0 }} />
              </button>
            ))}
          </div>
          <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-doux">
            <span>{enJourCourt(jours[0].jour)}</span><span>{enJourCourt(jours[Math.floor(jours.length / 2)].jour)}</span><span>Aujourd’hui</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
