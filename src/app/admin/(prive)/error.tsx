"use client";

export default function Erreur({ reset }: { reset: () => void }) {
  return (
    <div className="py-10">
      <h1 className="text-2xl">Cette page n’a pas pu s’afficher</h1>
      <p className="mt-3">La base de données n’a pas répondu. Vos données ne sont pas perdues.</p>
      <button type="button" onClick={reset} className="bouton mt-5">Réessayer</button>
    </div>
  );
}
