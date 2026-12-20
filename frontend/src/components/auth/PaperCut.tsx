import agentImg from "@/assets/login/police-agent.webp";

// Contour de l'ouverture ; chaque feuille de papier est percée du même trou, un peu décalé
const HOLE =
  "M256,-80 L256,0 C262,60 300,80 288,120 C276,185 170,180 130,222 C95,262 200,290 196,350 C192,410 105,420 112,490 C118,545 120,590 50,622 C130,640 205,620 240,560 C275,500 290,430 360,405 C420,384 480,396 700,385 L700,-80 Z";

const FULL_SHEET = "M-200,-200 H900 V1000 H-200 Z";
// Les feuilles sombres s'arrêtent avant les bords, sinon un filet gris apparaît autour de l'image
const INNER_SHEET = "M20,-200 H900 V430 H334 V710 H20 Z";

const sheets = [
  { fill: "#000000", outline: INNER_SHEET, offset: "translate(46 -30)" },
  { fill: "#BFBFBF", outline: INNER_SHEET, offset: "translate(23 -15)" },
  { fill: "#FFFFFF", outline: FULL_SHEET, offset: "translate(0 0)" },
];

/** Illustration en papier découpé noir et blanc : photo en couleur au fond, trois feuilles percées devant. */
const PaperCut = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 530 720" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" className={className}>
    <defs>
      <filter id="paper-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="5" dy="9" stdDeviation="8" floodColor="#000" floodOpacity="0.5" />
      </filter>
      <linearGradient id="photo-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.8" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id="photo-mask">
        <rect x="118" y="-10" width="705" height="470" fill="url(#photo-fade)" />
        <rect x="440" y="400" width="400" height="100" fill="#000" />
      </mask>
    </defs>

    <path d={HOLE} fill="#000" stroke="#000" strokeWidth="4" transform="translate(46 -30)" />
    <image
      href={agentImg}
      x="118"
      y="-10"
      width="705"
      height="470"
      preserveAspectRatio="xMidYMin slice"
      mask="url(#photo-mask)"
    />

    {sheets.map((sheet) => (
      <path
        key={sheet.fill}
        d={`${sheet.outline} ${HOLE}`}
        fillRule="evenodd"
        fill={sheet.fill}
        transform={sheet.offset}
        filter="url(#paper-shadow)"
      />
    ))}
  </svg>
);

export default PaperCut;
