"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

const LIENS = [
  { href: "/admin", nom: "Tableau de bord" },
  { href: "/admin/commandes", nom: "Commandes" },
  { href: "/admin/livraisons", nom: "Livraisons" },
  { href: "/admin/produits", nom: "Produits" },
  { href: "/admin/rayons", nom: "Rayons" },
  { href: "/admin/clients", nom: "Clients" },
  { href: "/admin/accueil", nom: "Accueil" },
  { href: "/admin/reglages", nom: "Réglages" },
];

export function NavigationAdmin() {
  const chemin = usePathname();
  const recherche = useSearchParams().toString();
  // Sur téléphone, les onglets défilent : celui de la page ouverte est toujours amené à l'écran.
  useEffect(() => {
    document.querySelectorAll('nav [aria-current="page"]').forEach((lien) => lien.scrollIntoView({ inline: "center", block: "nearest" }));
  }, [chemin, recherche]);
  return (
    <nav aria-label="Gestion" className="conteneur overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
      <ul className="flex gap-6 text-[0.9375rem] lg:gap-8">
        {LIENS.map(({ href, nom }) => {
          const actif = href === "/admin" ? chemin === href : chemin.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={actif ? "page" : undefined} className={`inline-flex min-h-12 items-center whitespace-nowrap border-b-2 font-bold ${actif ? "border-vert text-vert" : "border-transparent text-doux hover:text-encre"}`}>
                {nom}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
