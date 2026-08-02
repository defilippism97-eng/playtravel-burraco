// Badge del marchio PlayTravel Burraco: anello navy, sottile anello rosso,
// disco crema, cuore/picche ai lati, "PLAY"/"TRAVEL" curvati e claim lungo
// l'anello inferiore. Font hardcoded (non next/font) perché lo stesso
// markup è condiviso con src/app/icon.svg (favicon), che non ha accesso
// alle variabili font della pagina.
export function BrandMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="PlayTravel Burraco"
    >
      <defs>
        <path id="ptb-arc-play" d="M 51.97,77.6 A 53,53 0 0 1 148.03,77.6" />
        <path id="ptb-arc-travel" d="M 51.97,122.4 A 53,53 0 0 0 148.03,122.4" />
        <path id="ptb-arc-tagline" d="M 15,122.78 A 88,88 0 0 0 185,122.78" />
      </defs>

      <circle cx="100" cy="100" r="88" fill="none" stroke="#1E3550" strokeWidth="11" />
      <circle cx="100" cy="100" r="74" fill="none" stroke="#B23A2E" strokeWidth="2.2" />
      <circle cx="100" cy="100" r="71.5" fill="#F3ECDD" />

      <text
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="17"
        letterSpacing="2"
        fill="#1E3550"
      >
        <textPath href="#ptb-arc-play" startOffset="50%" textAnchor="middle">
          PLAY
        </textPath>
      </text>
      <text
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="15"
        letterSpacing="2"
        fill="#1E3550"
      >
        <textPath href="#ptb-arc-travel" startOffset="50%" textAnchor="middle">
          TRAVEL
        </textPath>
      </text>

      {/* cuore rosso (sinistra) */}
      <g transform="translate(68,100)">
        <path
          d="M 0,-6 C -3,-11 -11,-11 -11,-3 C -11,4 -5,9 0,14 C 5,9 11,4 11,-3 C 11,-11 3,-11 0,-6 Z"
          fill="#B23A2E"
        />
      </g>
      {/* picche nero (destra) */}
      <g transform="translate(132,100)">
        <path
          d="M 0,-14 C 5,-8 12,-2 12,5 C 12,11 6,14 2,11 C 2,11 1,13 5,16 L -5,16 C -1,13 -2,11 -2,11 C -6,14 -12,11 -12,5 C -12,-2 -5,-8 0,-14 Z"
          fill="#181B1D"
        />
      </g>

      <text
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        fontSize="9.5"
        letterSpacing="1.2"
        fill="#F3ECDD"
      >
        <textPath href="#ptb-arc-tagline" startOffset="50%" textAnchor="middle">
          GIOCA IN VACANZA CON NOI
        </textPath>
      </text>
    </svg>
  );
}
