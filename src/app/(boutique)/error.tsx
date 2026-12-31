"use client";

export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="conteneur min-h-[50vh] py-16 lg:py-24">
      <h1 className="text-2xl lg:text-3xl">La page n’a pas pu s’afficher</h1>
      <p className="mt-3">Vérifiez votre connexion, puis réessayez.</p>
      <button type="button" onClick={reset} className="bouton mt-6">Réessayer</button>
    </div>
  );
}
