import Link from "next/link";

type Lien = { href: string; nom: string };

export function EntetePage({ titre, description, parents = [] }: { titre: string; description?: string; parents?: Lien[] }) {
  return (
    <div className="pb-5 pt-6 lg:pt-10">
      <FilAriane parents={parents} />
      <h1 className="text-2xl lg:text-3xl">{titre}</h1>
      {description && <p className="mt-2 max-w-[60ch] text-doux">{description}</p>}
    </div>
  );
}

export function FilAriane({ parents }: { parents: Lien[] }) {
  return (
    <nav aria-label="Fil d’Ariane" className="mb-2 text-sm text-doux">
      <ol className="flex flex-wrap">
        {[{ href: "/", nom: "Accueil" }, ...parents].map((p, i) => (
          <li key={p.href} className="flex items-center">
            {i > 0 && <span aria-hidden="true" className="mx-2">/</span>}
            <Link href={p.href} className="inline-flex min-h-8 items-center hover:underline hover:underline-offset-4">{p.nom}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
