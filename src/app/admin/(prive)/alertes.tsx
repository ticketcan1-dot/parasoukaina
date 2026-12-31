"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconeCloche } from "@/components/icones";
import { enJourLong } from "@/lib/dates";
import { formaterPrix } from "@/lib/prix";
import type { AlertesAdmin } from "../alertes/route";
import { marquerVues } from "./actions";

const VIDE: AlertesAdmin = { nouvelles: [], livraisons: [] };

/** Deux notes discrètes à l'arrivée d'une commande. */
function sonner() {
  try {
    const son = new AudioContext();
    [880, 1318.5].forEach((frequence, i) => {
      const note = son.createOscillator();
      const volume = son.createGain();
      const debut = son.currentTime + i * 0.14;
      note.frequency.value = frequence;
      volume.gain.setValueAtTime(0, debut);
      volume.gain.linearRampToValueAtTime(0.12, debut + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, debut + 0.9);
      note.connect(volume).connect(son.destination);
      note.start(debut);
      note.stop(debut + 1);
    });
  } catch {
    // Le navigateur refuse le son tant que la page n'a pas été touchée.
  }
}

export function Alertes() {
  const router = useRouter();
  const [alertes, setAlertes] = useState(VIDE);
  const [ouvert, setOuvert] = useState(false);
  const [peutPrevenir, setPeutPrevenir] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const derniere = useRef<number | null>(null);

  useEffect(() => {
    async function verifier() {
      try {
        const r = await fetch("/admin/alertes", { cache: "no-store" });
        if (!r.ok || r.redirected) return;
        const recues: AlertesAdmin = await r.json();
        setAlertes(recues);
        const max = Math.max(0, ...recues.nouvelles.map((c) => c.id));
        if (derniere.current !== null && max > derniere.current) {
          sonner();
          router.refresh();
          if (document.hidden && "Notification" in window && Notification.permission === "granted") {
            const [c] = recues.nouvelles;
            new Notification(`Nouvelle commande ${c.reference}`, { body: `${c.nom}, ${formaterPrix(c.total)}`, icon: "/logo.webp" });
          }
        }
        derniere.current = Math.max(max, derniere.current ?? 0);
      } catch {
        // Connexion coupée : prochain essai dans 20 secondes.
      }
    }
    void verifier();
    const minuterie = setInterval(verifier, 20_000);
    return () => clearInterval(minuterie);
  }, [router]);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => !zone.current?.contains(e.target as Node) && setOuvert(false);
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  const { nouvelles, livraisons } = alertes;
  const nombre = nouvelles.length;
  const ligne = "block px-4 py-2.5 text-sm hover:bg-brume";
  return (
    <div ref={zone} className="relative">
      <button
        type="button"
        aria-expanded={ouvert}
        aria-label={`Alertes, ${nombre} nouvelle${nombre > 1 ? "s" : ""} commande${nombre > 1 ? "s" : ""}`}
        onClick={() => { setOuvert((o) => !o); setPeutPrevenir("Notification" in window && Notification.permission === "default"); }}
        className="relative inline-flex size-11 items-center justify-center rounded-lg text-vert hover:bg-brume"
      >
        <IconeCloche />
        {nombre > 0 && <span className="absolute right-0.5 top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-erreur px-1 text-[0.75rem] font-bold leading-none text-white">{nombre}</span>}
      </button>
      {ouvert && (
        <div className="absolute right-0 top-full z-30 mt-1 max-h-[70dvh] w-[min(22rem,calc(100vw-2.5rem))] overflow-y-auto rounded-lg border border-tablette bg-white shadow-[0_12px_32px_rgb(2_40_14/0.14)] max-sm:fixed max-sm:inset-x-5 max-sm:top-16 max-sm:w-auto">
          <div className="flex items-center justify-between gap-3 px-4 pt-3">
            <h2 className="text-base">Nouvelles commandes</h2>
            {nombre > 0 && <button type="button" className="min-h-9 shrink-0 text-xs font-bold text-vert hover:underline" onClick={async () => { await marquerVues(); setAlertes((a) => ({ ...a, nouvelles: [] })); }}>Tout est vu</button>}
          </div>
          {nombre === 0 && <p className="px-4 pb-3 pt-1 text-sm text-doux">Aucune nouvelle commande.</p>}
          {nouvelles.map((c) => (
            <Link key={c.id} href={`/admin/commandes?q=${c.reference}`} onClick={() => setOuvert(false)} className={ligne}>
              <span className="flex justify-between gap-3 font-bold"><span>{c.nom}</span><span>{formaterPrix(c.total)}</span></span>
              <span className="text-xs text-doux">{c.reference}</span>
            </Link>
          ))}
          {livraisons.length > 0 && (
            <>
              <h2 className="border-t border-trait px-4 pt-3 text-base">À remettre sous 48 h</h2>
              {livraisons.map((c) => (
                <Link key={c.id} href={`/admin/commandes?q=${c.reference}`} onClick={() => setOuvert(false)} className={ligne}>
                  <span className="block font-bold">{c.nom}{c.ville && `, ${c.ville}`}</span>
                  <span className="text-xs text-doux">{enJourLong(c.dateLivraison)}, {c.reference}</span>
                </Link>
              ))}
            </>
          )}
          {peutPrevenir && (
            <button type="button" onClick={async () => { await Notification.requestPermission(); setPeutPrevenir(false); }} className="w-full border-t border-trait px-4 py-3 text-left text-sm font-bold text-vert hover:bg-brume">
              Me prévenir aussi quand cet onglet est en arrière-plan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
