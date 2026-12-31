import type { ReactNode } from "react";

type Base = { nom: string; libelle: string; aide?: string; erreur?: string; className?: string };

export function Groupe({ nom, libelle, aide, erreur, className, children }: Base & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={`c-${nom}`} className="block text-sm font-bold">{libelle}</label>
      {aide && <p className="text-xs text-doux">{aide}</p>}
      <div className="mt-1.5">{children}</div>
      {erreur && <p id={`e-${nom}`} role="alert" className="mt-1.5 text-sm text-erreur">{erreur}</p>}
    </div>
  );
}

const lies = (nom: string, erreur?: string) => ({
  id: `c-${nom}`,
  name: nom,
  "aria-invalid": Boolean(erreur),
  "aria-describedby": erreur ? `e-${nom}` : undefined,
});

export function Texte({ nom, libelle, aide, erreur, className, ...reste }: Base & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Groupe {...{ nom, libelle, aide, erreur, className }}>
      <input {...reste} {...lies(nom, erreur)} className="champ" />
    </Groupe>
  );
}

export function TexteLong({ nom, libelle, aide, erreur, className, ...reste }: Base & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Groupe {...{ nom, libelle, aide, erreur, className }}>
      <textarea rows={3} {...reste} {...lies(nom, erreur)} className="champ" />
    </Groupe>
  );
}

export function Selection({ nom, libelle, aide, erreur, className, children, ...reste }: Base & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Groupe {...{ nom, libelle, aide, erreur, className }}>
      <select {...reste} {...lies(nom, erreur)} className="champ">{children}</select>
    </Groupe>
  );
}

export function Case({ nom, libelle, aide, ...reste }: { nom: string; libelle: string; aide?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
      <input type="checkbox" name={nom} {...reste} className="mt-0.5 size-5 shrink-0 accent-vert" />
      <span>
        <span className="block text-sm font-bold">{libelle}</span>
        {aide && <span className="block text-xs text-doux">{aide}</span>}
      </span>
    </label>
  );
}
