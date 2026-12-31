import type { Metadata } from "next";
import Link from "next/link";
import { enMoment } from "@/lib/dates";
import { formaterPrix } from "@/lib/prix";
import { exigerAdmin } from "@/lib/session";
import { lireTout } from "@/lib/supabase";
import { lienWhatsApp } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Clients" };

type Client = { telephone_cle: string; nom: string; telephone: string; ville: string; adresse: string; commandes: number; montant: number; derniere: string };

export default async function Page() {
  const base = await exigerAdmin();
  const clients = await lireTout<Client>((de, a) => base.from("clients").select("*").order("derniere", { ascending: false }).order("telephone_cle").range(de, a));
  return (
    <>
      <h1 className="text-2xl">Clients</h1>
      <p className="mt-1 text-doux">{clients.length === 0 ? "Vos clients apparaîtront ici dès la première commande." : `${clients.length} client${clients.length > 1 ? "s" : ""}, regroupés par numéro de téléphone.`}</p>
      <ul className="mt-5 divide-y divide-trait border-y border-trait">
        {clients.map((c) => (
          <li key={c.telephone_cle} className="grid items-center gap-x-6 gap-y-1 py-3 sm:grid-cols-[1.4fr_1fr_auto]">
            <div>
              <p className="font-bold">{c.nom}</p>
              <p className="text-sm">{c.telephone}</p>
              <p className="text-sm text-doux">{[c.adresse, c.ville].filter(Boolean).join(", ")}</p>
            </div>
            <div className="text-sm">
              <p><span className="font-bold">{formaterPrix(c.montant)}</span>, {c.commandes} commande{c.commandes > 1 ? "s" : ""}</p>
              <p className="text-doux">Dernière : {enMoment(c.derniere)}</p>
            </div>
            <div className="flex gap-5 text-sm">
              <Link href={`/admin/commandes?q=${c.telephone_cle}`} className="lien inline-flex min-h-11 items-center">Commandes</Link>
              <a href={lienWhatsApp(c.telephone)} target="_blank" rel="noopener" className="lien inline-flex min-h-11 items-center">WhatsApp</a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
