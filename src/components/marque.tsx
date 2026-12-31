import Image from "next/image";
import { TITRE_SITE } from "@/lib/site";

/** Emblème du logo et nom écrit en texte : reste net et lisible en petit, contrairement au logo rond entier. */
export function Marque() {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <Image src="/logo.webp" alt="" width={181} height={160} priority unoptimized className="h-9 w-auto sm:h-12" />
      <span className="leading-none" aria-label={TITRE_SITE}>
        <span className="block whitespace-nowrap font-titre text-[1.0625rem] font-extrabold tracking-[-0.01em] text-vert sm:text-[1.375rem]">NABD EL ATLAS</span>
        <span className="mt-1 block font-titre text-[0.625rem] font-bold tracking-[0.2em] text-feuille-texte sm:text-[0.75rem]">PARAPHARMACIE</span>
      </span>
    </span>
  );
}
