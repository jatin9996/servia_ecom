export function Bottle({
  accent,
  mark,
  size = 220,
  title,
  category = "serum",
}: {
  accent: string;
  mark: string;
  size?: number;
  title?: string;
  category?: string;
}) {
  const width = Math.round(size * 0.56);

  if (category === "moisturiser") {
    return (
      <svg
        width={width}
        height={size}
        viewBox="0 0 140 250"
        role={title ? "img" : "presentation"}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        className="drop-shadow-[0_14px_22px_rgba(10,25,47,0.14)]"
      >
        {/* Jar lid */}
        <rect x="24" y="106" width="92" height="24" rx="5" fill="#0A192F" />
        <rect x="30" y="110" width="12" height="16" rx="2" fill="#FFFFFF" opacity="0.14" />
        <rect x="26" y="128" width="88" height="6" fill="#0F294D" />
        {/* Jar body */}
        <rect x="20" y="134" width="100" height="94" rx="14" fill={accent} />
        <path
          d="M28 144v74"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.22"
        />
        {/* Label */}
        <rect x="32" y="150" width="76" height="62" rx="3" fill="#FFFFFF" />
        <rect x="32" y="150" width="76" height="62" rx="3" fill="none" stroke="#D6E0EC" strokeWidth="0.8" />
        <rect x="32" y="150" width="76" height="4" rx="1.5" fill="#1B3F73" />
        <text
          x="70"
          y="179"
          textAnchor="middle"
          fill="#0A192F"
          fontFamily="Georgia, serif"
          fontWeight="600"
          fontSize={mark.length > 5 ? 11 : 16}
        >
          {mark}
        </text>
        <line x1="50" y1="188" x2="90" y2="188" stroke="#D6E0EC" strokeWidth="1" />
        <text
          x="70"
          y="201"
          textAnchor="middle"
          fill="#5A6B82"
          fontFamily="system-ui, sans-serif"
          fontWeight="600"
          fontSize="7.5"
          letterSpacing="1.8"
        >
          SERAVIA
        </text>
      </svg>
    );
  }

  if (category === "cleanser") {
    return (
      <svg
        width={width}
        height={size}
        viewBox="0 0 140 250"
        role={title ? "img" : "presentation"}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        className="drop-shadow-[0_14px_22px_rgba(10,25,47,0.14)]"
      >
        {/* Pump head */}
        <path d="M62 8h34a4 4 0 0 1 4 4v5H62V8z" fill="#0A192F" />
        <rect x="60" y="17" width="20" height="16" fill="#0F294D" />
        <rect x="52" y="32" width="36" height="12" rx="2" fill="#0A192F" />
        {/* Tall cylinder body */}
        <rect x="30" y="44" width="80" height="186" rx="14" fill={accent} />
        <path
          d="M39 58v156"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.22"
        />
        {/* Label */}
        <rect x="38" y="96" width="64" height="92" rx="3" fill="#FFFFFF" />
        <rect x="38" y="96" width="64" height="92" rx="3" fill="none" stroke="#D6E0EC" strokeWidth="0.8" />
        <rect x="38" y="96" width="64" height="4" rx="1.5" fill="#1B3F73" />
        <text
          x="70"
          y="138"
          textAnchor="middle"
          fill="#0A192F"
          fontFamily="Georgia, serif"
          fontWeight="600"
          fontSize={mark.length > 5 ? 11 : 15}
        >
          {mark}
        </text>
        <line x1="52" y1="150" x2="88" y2="150" stroke="#D6E0EC" strokeWidth="1" />
        <text
          x="70"
          y="166"
          textAnchor="middle"
          fill="#5A6B82"
          fontFamily="system-ui, sans-serif"
          fontWeight="600"
          fontSize="7.5"
          letterSpacing="1.8"
        >
          SERAVIA
        </text>
      </svg>
    );
  }

  if (category === "sunscreen") {
    return (
      <svg
        width={width}
        height={size}
        viewBox="0 0 140 250"
        role={title ? "img" : "presentation"}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        className="drop-shadow-[0_14px_22px_rgba(10,25,47,0.14)]"
      >
        {/* Sleek fluid nozzle & cap */}
        <rect x="54" y="12" width="32" height="28" rx="4" fill="#0A192F" />
        <rect x="57" y="15" width="5" height="20" rx="2" fill="#FFFFFF" opacity="0.15" />
        <rect x="44" y="40" width="52" height="7" rx="2" fill="#0F294D" />
        {/* Fluid tube body */}
        <path
          d="M36 47h68l6 24v143a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16V71l6-24z"
          fill={accent}
        />
        <path
          d="M38 74v136a8 8 0 0 0 6 8"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.24"
        />
        {/* Label */}
        <rect x="40" y="102" width="60" height="84" rx="3" fill="#FFFFFF" />
        <rect x="40" y="102" width="60" height="84" rx="3" fill="none" stroke="#D6E0EC" strokeWidth="0.8" />
        <rect x="40" y="102" width="60" height="4" rx="1.5" fill="#1B3F73" />
        <text
          x="70"
          y="142"
          textAnchor="middle"
          fill="#0A192F"
          fontFamily="Georgia, serif"
          fontWeight="600"
          fontSize={mark.length > 5 ? 11 : 15}
        >
          {mark}
        </text>
        <line x1="54" y1="154" x2="86" y2="154" stroke="#D6E0EC" strokeWidth="1" />
        <text
          x="70"
          y="170"
          textAnchor="middle"
          fill="#5A6B82"
          fontFamily="system-ui, sans-serif"
          fontWeight="600"
          fontSize="7.5"
          letterSpacing="1.8"
        >
          SERAVIA
        </text>
      </svg>
    );
  }

  // Default: Serum / Treatment dropper bottle
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 140 250"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className="drop-shadow-[0_14px_22px_rgba(10,25,47,0.14)]"
    >
      {/* Dropper bulb & collar */}
      <path d="M58 6h24a8 8 0 0 1 8 8v15H50V14a8 8 0 0 1 8-8z" fill="#0A192F" />
      <rect x="55" y="10" width="5" height="14" rx="2" fill="#FFFFFF" opacity="0.16" />
      <rect x="46" y="29" width="48" height="13" rx="2" fill="#0F294D" />
      <rect x="50" y="42" width="40" height="5" fill="#1B3F73" opacity="0.9" />

      {/* Bottle body */}
      <path
        d="M34 47h72l10 18v149a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16V65z"
        fill={accent}
      />
      <path d="M40 65h60l6 12v8H34v-8z" fill="#0A192F" opacity="0.12" />
      <path
        d="M33 67v145a10 10 0 0 0 8 10"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.24"
      />

      {/* Clinical label */}
      <rect x="40" y="114" width="60" height="72" rx="3" fill="#FFFFFF" />
      <rect x="40" y="114" width="60" height="72" rx="3" fill="none" stroke="#D6E0EC" strokeWidth="0.8" />
      <rect x="40" y="114" width="60" height="4" rx="1.5" fill="#1B3F73" />

      <text
        x="70"
        y="148"
        textAnchor="middle"
        fill="#0A192F"
        fontFamily="Georgia, serif"
        fontWeight="600"
        fontSize={mark.length > 5 ? 11 : 16}
      >
        {mark}
      </text>
      <line x1="54" y1="158" x2="86" y2="158" stroke="#D6E0EC" strokeWidth="1" />
      <text
        x="70"
        y="172"
        textAnchor="middle"
        fill="#5A6B82"
        fontFamily="system-ui, sans-serif"
        fontWeight="600"
        fontSize="7.5"
        letterSpacing="1.8"
      >
        SERAVIA
      </text>
    </svg>
  );
}
