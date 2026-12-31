/**
 * Le décor de l'accueil, tiré du logo : le pouls (nabd) court le long de l'étagère
 * et devient la crête de l'Atlas, derrière laquelle le soleil se lève.
 */
export function Panorama() {
  return (
    <div className="panorama" aria-hidden="true">
      <span className="soleil" />
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none">
        <path className="fill-[#dcebcf]" d="M380 300 520 214l58 20 96-92 52 40 74-88 92 96 60-44 98 82 70-36 88 62 70-24 62 70z" />
        <path className="fill-[#c4dcb2]" d="M560 300l118-74 54 26 98-96 66 62 72-52 108 84 92-34 108 62 164-14v36z" />
      </svg>
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="pouls">
        <path
          vectorEffect="non-scaling-stroke"
          d="M0 262H92l16-24 18 48 24-128 26 134 20-54 14 24H330l14-22 16 36 20-84 22 106 16-36H442L520 214l58 20 96-92 52 40 74-88 92 96 60-44 98 82 70-36 88 62 70-24 28 32H1440"
        />
      </svg>
    </div>
  );
}
