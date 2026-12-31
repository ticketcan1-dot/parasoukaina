import type { Metadata } from "next";
import Link from "next/link";
import { EntetePage } from "@/components/entete-page";
import { getMarques } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Marques", alternates: { canonical: "/marques" } };

export default async function Page() {
  const marques = await getMarques();
  return (
    <div className="conteneur">
      <EntetePage titre="Marques" />
      <ul className="mt-4 grid border-t border-trait sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
        {marques.map((m) => (
          <li key={m.slug} className="border-b border-trait">
            <Link href={`/marque/${m.slug}`} className="group flex min-h-16 items-center justify-between gap-4">
              <span className="text-lg font-bold text-vert underline-offset-4 group-hover:underline">{m.nom}</span>
              <span className="text-sm text-doux">{m.total} produit{m.total > 1 ? "s" : ""}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
