"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { BESOINS } from "@/lib/besoins";
import { IconeFermer, IconeMenu, IconeWhatsApp } from "./icones";

export type LienNav = { href: string; nom: string };

export function NavigationBureau({ liens }: { liens: LienNav[] }) {
  const chemin = usePathname();
  return (
    <nav aria-label="Rayons" className="hidden border-t border-trait lg:block">
      <ul className="conteneur flex items-center justify-between">
        {liens.map(({ href, nom }) => {
          const actif = chemin === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={`inline-flex min-h-12 items-center border-b-2 text-sm font-bold ${
                  actif ? "border-vert text-vert" : "border-transparent hover:border-tablette"
                } ${href === "/promotions" ? "text-or" : ""}`}
              >
                {nom}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function MenuMobile({ liens, lienWhatsApp }: { liens: LienNav[]; lienWhatsApp: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fermer = () => ref.current?.close();
  return (
    <>
      <button type="button" aria-label="Ouvrir le menu" onClick={() => ref.current?.showModal()} className="-ml-2 inline-flex size-11 items-center justify-center rounded-lg text-vert lg:hidden">
        <IconeMenu />
      </button>
      <dialog ref={ref} aria-label="Menu" className="panneau gauche" onClick={(e) => e.target === e.currentTarget && fermer()}>
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="flex items-center justify-between border-b border-trait px-5 py-3">
            <p className="text-xl font-bold text-vert">Menu</p>
            <button type="button" onClick={fermer} aria-label="Fermer le menu" className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-vert">
              <IconeFermer />
            </button>
          </div>
          <nav aria-label="Menu principal" className="grow px-5 pb-6">
            <ul className="divide-y divide-trait">
              {liens.map(({ href, nom }) => (
                <li key={href}>
                  <Link href={href} onClick={fermer} className={`flex min-h-13 items-center text-lg font-bold ${href === "/promotions" ? "text-or" : "text-vert"}`}>
                    {nom}
                  </Link>
                </li>
              ))}
            </ul>
            <h2 className="mt-7 text-base">Par besoin</h2>
            <ul className="mt-1 columns-2 gap-5">
              {BESOINS.map((b) => (
                <li key={b.slug}>
                  <Link href={`/besoin/${b.slug}`} onClick={fermer} className="flex min-h-11 items-center text-sm">
                    {b.nom}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-trait px-5 py-4">
            {lienWhatsApp && (
              <a href={lienWhatsApp} target="_blank" rel="noopener" className="bouton w-full">
                <IconeWhatsApp /> Écrire sur WhatsApp
              </a>
            )}
            <Link href="/contact" onClick={fermer} className="mt-1 flex min-h-11 items-center justify-center text-sm font-bold text-vert">
              Contact et commandes
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
