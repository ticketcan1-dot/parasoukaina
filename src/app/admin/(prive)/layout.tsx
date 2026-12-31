import Link from "next/link";
import { Suspense } from "react";
import { Marque } from "@/components/marque";
import { exigerAdmin } from "@/lib/session";
import { tablesAbsentes } from "@/lib/supabase";
import { seDeconnecter } from "../connexion/actions";
import { Alertes } from "./alertes";
import { NavigationAdmin } from "./navigation";

export default function PriveLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-doux">Chargement…</p>}>
      <Protege>{children}</Protege>
    </Suspense>
  );
}

async function Protege({ children }: { children: React.ReactNode }) {
  const base = await exigerAdmin();
  const { error } = await base.from("reglages").select("id").limit(1);
  if (tablesAbsentes(error)) return <Installation />;
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-trait bg-white">
        <div className="conteneur flex items-center gap-4">
          <Link href="/admin" aria-label="Tableau de bord" className="mr-auto py-2.5"><Marque /></Link>
          <Alertes />
          <a href="/" target="_blank" className="hidden min-h-11 items-center text-sm font-bold text-vert hover:underline sm:inline-flex">Voir le site</a>
          <form action={seDeconnecter}>
            <button type="submit" className="min-h-11 text-sm text-doux hover:underline">Quitter</button>
          </form>
        </div>
        <NavigationAdmin />
      </header>
      <main className="conteneur grow py-8">{children}</main>
    </>
  );
}

function Installation() {
  return (
    <main className="conteneur max-w-2xl py-12">
      <Marque />
      <h1 className="mt-8 text-2xl">Dernière étape : installer la base</h1>
      <p className="mt-3">Votre compte fonctionne, mais les tables du site n’existent pas encore dans Supabase.</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5">
        <li>Dans Supabase, ouvrez « SQL Editor », puis « New query ».</li>
        <li>Collez tout le contenu du fichier <code>supabase/installation.sql</code> et appuyez sur « Run ».</li>
        <li>Revenez ici et rechargez la page.</li>
      </ol>
    </main>
  );
}
