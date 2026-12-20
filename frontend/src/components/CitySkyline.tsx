/** [gauche, largeur, hauteur] des immeubles, posés sur la ligne du bas. */
const buildings = [
  [0, 44, 30], [58, 30, 22], [96, 46, 34], [160, 28, 70], [171, 4, 96], [194, 36, 48], [246, 44, 44], [286, 62, 58],
  [346, 34, 96], [380, 34, 52], [424, 22, 108], [433, 4, 132], [452, 56, 88], [514, 18, 74], [534, 36, 142],
  [578, 62, 156], [590, 26, 168], [632, 206, 44],
  [852, 44, 118], [904, 40, 196], [912, 24, 212], [922, 4, 246], [952, 30, 150], [988, 46, 108], [1030, 34, 172],
  [1072, 78, 132], [1156, 36, 62], [1200, 30, 30], [1262, 44, 34], [1318, 30, 26], [1356, 40, 36], [1408, 32, 28],
];

const palms = [[132, 62, 1], [402, 72, 0.8], [1176, 96, 1.2]];

const Minaret = ({ x }: { x: number }) => (
  <path d={`M${x - 5} 250V96H${x - 8}V88H${x - 5}V58L${x} 30L${x + 5} 58V88H${x + 8}V96H${x + 5}V250Z`} />
);

/** Silhouette de ville inspirée de Conakry : grande mosquée, palmiers et pont. */
const CitySkyline = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 1440 250" preserveAspectRatio="xMidYMax slice" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M0 232H1440V250H0Z" />
    {buildings.map(([x, width, height]) => (
      <rect key={x} x={x} y={250 - height} width={width} height={height} />
    ))}

    {[652, 692, 778, 818].map((x) => (
      <Minaret key={x} x={x} />
    ))}
    <path d="M700 250V168H770V250ZM704 168C692 136 716 116 735 100C754 116 778 136 766 168ZM734 84H736V104H734Z" />
    <path d="M660 206C660 190 672 186 672 180C672 186 684 190 684 206ZM786 206C786 190 798 186 798 180C798 186 810 190 810 206Z" />

    {palms.map(([x, height, scale]) => (
      <g key={x} transform={`translate(${x} ${250 - height}) scale(${scale})`}>
        <path d="M-1.5 0C1 30 1 60 -2 100H4C5 60 4 30 1.5 0Z" />
        <path d="M0 2C-8 -10 -20 -8 -25 4C-17 -2 -8 -1 0 2C-12 1 -19 9 -18 19C-13 10 -7 5 0 2C8 -10 20 -8 25 4C17 -2 8 -1 0 2C12 1 19 9 18 19C13 10 7 5 0 2C-5 -8 -3 -15 4 -19C3 -11 3 -5 0 2Z" />
      </g>
    ))}

    <path d="M1196 226L1440 128V146L1236 232Z" />
    <path d="M1352 250V92H1360V250Z" />
    <path
      d="M1214 218Q1310 170 1356 94Q1390 112 1440 84M1250 204V199M1270 196V187M1290 188V174M1310 180V156M1330 172V134M1380 152V105M1400 144V104M1420 136V95"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </svg>
);

export default CitySkyline;
