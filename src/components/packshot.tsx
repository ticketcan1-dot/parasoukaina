import { estForme, estTeinte, TEINTES, type Forme } from "@/lib/packshot";

/**
 * Dessin d'emballage affiché tant qu'un produit n'a pas de photo. Toutes les
 * formes partagent la même échelle et reposent sur le bas du cadre (y = 220).
 */

type Etiquette = { x: number; largeur: number; haut: number; lignes: number };

const ETIQUETTES: Record<Forme, Etiquette> = {
  tube: { x: 80, largeur: 56, haut: 74, lignes: 3 },
  pompe: { x: 80, largeur: 66, haut: 104, lignes: 3 },
  flacon: { x: 80, largeur: 60, haut: 92, lignes: 3 },
  pot: { x: 80, largeur: 90, haut: 172, lignes: 2 },
  serum: { x: 80, largeur: 44, haut: 134, lignes: 3 },
  spray: { x: 80, largeur: 42, haut: 88, lignes: 4 },
  bille: { x: 80, largeur: 46, haut: 158, lignes: 2 },
  boite: { x: 74, largeur: 74, haut: 128, lignes: 3 },
  pilulier: { x: 80, largeur: 60, haut: 134, lignes: 3 },
  dentifrice: { x: 80, largeur: 46, haut: 62, lignes: 4 },
};

const Volume = ({ d }: { d: string }) => <path d={d} fill="url(#ps-volume)" />;

function Contenant({ forme, couleur }: { forme: Forme; couleur: string }) {
  const corps = "#fbfcfa";
  const plein = (d: string, fond: string) => (
    <>
      <path d={d} fill={fond} />
      <Volume d={d} />
    </>
  );
  switch (forme) {
    case "tube":
      return (
        <>
          {plein("M44 40h72l-8 142H52z", corps)}
          <path d="M44 40h72l-.5 9h-71z" fill="#00000010" />
          {plein("M50.6 158h58.8l-1.4 24H52z", couleur)}
          {plein("M54 182h52v34a4 4 0 0 1-4 4H58a4 4 0 0 1-4-4z", corps)}
        </>
      );
    case "dentifrice":
      return (
        <>
          {plein("M50 26h60l-6 160H56z", corps)}
          <path d="M50 26h60l-.4 10H50.4z" fill="#00000010" />
          {plein("M50.6 42h58.8l-.5 12H51.1z", couleur)}
          {plein("M55.4 170h49.2l-.6 16H56z", couleur)}
          {plein("M62 186h36v31a3 3 0 0 1-3 3H65a3 3 0 0 1-3-3z", corps)}
        </>
      );
    case "pompe":
      return (
        <>
          <path d="M76 22h8v26h-8z" fill="#dfe6df" />
          {plein("M52 18c0-4 3-6 7-6h32a4 4 0 0 1 4 4v8H64c-5 0-7 2-8 5h-6z", corps)}
          {plein("M64 46h32v16H64z", corps)}
          {plein("M58 60h44c10 4 16 10 16 22v128a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10V82c0-12 6-18 16-22z", corps)}
          {plein("M42 184h76v14H42z", couleur)}
        </>
      );
    case "flacon":
      return (
        <>
          {plein("M62 34a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28H62z", couleur)}
          {plein("M60 60h40c9 3 14 9 14 20v130a10 10 0 0 1-10 10H56a10 10 0 0 1-10-10V80c0-11 5-17 14-20z", corps)}
          {plein("M46 182h68v5H46z", couleur)}
        </>
      );
    case "pot":
      return (
        <>
          {plein("M26 134a5 5 0 0 1 5-5h98a5 5 0 0 1 5 5v22H26z", couleur)}
          {plein("M29 156h102v52a12 12 0 0 1-12 12H41a12 12 0 0 1-12-12z", corps)}
        </>
      );
    case "serum":
      return (
        <>
          {plein("M70 58c0-8 4-12 10-12s10 4 10 12v18H70z", "#e7ece6")}
          {plein("M66 74h28v24H66z", couleur)}
          {plein("M62 97h36c7 2 10 7 10 14v101a8 8 0 0 1-8 8H60a8 8 0 0 1-8-8V111c0-7 3-12 10-14z", corps)}
          {plein("M52 194h56v6H52z", couleur)}
        </>
      );
    case "spray":
      return (
        <>
          {plein("M58 30a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v34H58z", corps)}
          {plein("M54 72c0-6 4-9 10-9h32c6 0 10 3 10 9v143a5 5 0 0 1-5 5H59a5 5 0 0 1-5-5z", corps)}
          {plein("M54 178h52v26H54z", couleur)}
        </>
      );
    case "bille":
      return (
        <>
          {plein("M56 124c0-12 10-18 24-18s24 6 24 18v22H56z", couleur)}
          {plein("M52 146h56v64a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10z", corps)}
        </>
      );
    case "boite":
      return (
        <>
          <path d="M32 104h84v116H32z" fill={corps} />
          <path d="M116 104l14-9v116l-14 9z" fill="#dde5dc" />
          <path d="M32 104l14-9h84l-14 9z" fill="#eef2ed" />
          <path d="M32 190h84v14H32z" fill={couleur} />
          <path d="M116 190l14-9v14l-14 9z" fill={couleur} />
          <path d="M116 190l14-9v14l-14 9z" fill="#00000026" />
        </>
      );
    case "pilulier":
      return (
        <>
          {plein("M48 88a4 4 0 0 1 4-4h56a4 4 0 0 1 4 4v24H48z", corps)}
          {plein("M52 111h56c5 2 7 5 7 10v89a10 10 0 0 1-10 10H55a10 10 0 0 1-10-10v-89c0-5 2-8 7-10z", couleur)}
          <path d="M45 126h70v72H45z" fill={corps} />
          <Volume d="M45 126h70v72H45z" />
        </>
      );
  }
}

function couperEnLignes(texte: string, parLigne: number, max: number): string[] {
  const lignes: string[] = [];
  for (const mot of texte.split(" ")) {
    const derniere = lignes.at(-1);
    if (derniere !== undefined && `${derniere} ${mot}`.length <= parLigne) lignes[lignes.length - 1] = `${derniere} ${mot}`;
    else lignes.push(mot);
  }
  return lignes.slice(0, max);
}

type Props = { forme: string; teinte: string; marque: string; nom: string; contenance: string; className?: string };

export function Packshot({ forme, teinte, marque, nom, contenance, className = "packshot" }: Props) {
  const f: Forme = estForme(forme) ? forme : "flacon";
  const { couleur } = TEINTES[estTeinte(teinte) ? teinte : "vert"];
  const e = ETIQUETTES[f];
  const tailleMarque = Math.min(9.5, e.largeur / (marque.length * 0.6));
  const tailleNom = 5.4;
  const lignes = couperEnLignes(nom, Math.floor(e.largeur / (tailleNom * 0.55)), e.lignes);
  return (
    <svg viewBox="0 0 160 220" className={className} aria-hidden="true" focusable="false">
      <Contenant forme={f} couleur={couleur} />
      <g textAnchor="middle" fill="#2f3a33" fontFamily="var(--font-sans)">
        <text x={e.x} y={e.haut} fontSize={tailleMarque} fontWeight="800" letterSpacing="-0.1">
          {marque}
        </text>
        {lignes.map((ligne, i) => (
          <text key={i} x={e.x} y={e.haut + 11 + i * 7} fontSize={tailleNom} fontWeight="500">
            {ligne}
          </text>
        ))}
        {e.lignes > 2 && (
          <text x={e.x} y={e.haut + 16 + lignes.length * 7} fontSize="4.6" fill="#59685e">
            {contenance}
          </text>
        )}
      </g>
    </svg>
  );
}

/** Dégradé commun à tous les dessins, à placer une seule fois dans la page. */
export function DegradesPackshot() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ps-volume" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#1d3a26" stopOpacity="0.26" />
          <stop offset="0.1" stopColor="#1d3a26" stopOpacity="0.1" />
          <stop offset="0.26" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="0.42" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.78" stopColor="#1d3a26" stopOpacity="0.06" />
          <stop offset="1" stopColor="#1d3a26" stopOpacity="0.24" />
        </linearGradient>
      </defs>
    </svg>
  );
}
