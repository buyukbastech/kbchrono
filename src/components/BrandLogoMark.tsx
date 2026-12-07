import React, { useId } from "react";

interface BrandLogoMarkProps {
  brand: string;
}

const GoldDefs = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="#FFF4C2" />
      <stop offset="48%" stopColor="#E5C158" />
      <stop offset="100%" stopColor="#B8860B" />
    </linearGradient>
  </defs>
);

export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({ brand }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `kb-gold-${uid}`;
  const key = brand.toLowerCase().trim();

  // "All" / House logo
  if (key === "all" || key === "kbchrono" || key === "kb custom-made") {
    return (
      <img
        src="/kb-logo.png"
        alt={brand}
        className="w-10 h-10 sm:w-11 sm:h-11 object-contain select-none transition-transform duration-300 group-hover:scale-110"
        draggable={false}
      />
    );
  }

  // ROLEX — Iconic 5-point Coronet Crown + ROLEX serif
  if (key.includes("rolex")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Rolex"
      >
        <GoldDefs id={gradId} />
        <g fill={`url(#${gradId})`}>
          {/* 5 pearls */}
          <circle cx="20" cy="21" r="2.3" />
          <circle cx="30" cy="15.5" r="2.4" />
          <circle cx="40" cy="13" r="2.6" />
          <circle cx="50" cy="15.5" r="2.4" />
          <circle cx="60" cy="21" r="2.3" />
          {/* 5 tapered crown spikes */}
          <path d="M20.6 23.2 L28.2 44 L31.2 43.2 L21.8 22.8 Z" />
          <path d="M29.6 17.8 L33.2 43.2 L36.4 42.8 L31.2 17.5 Z" />
          <path d="M38.8 15.6 L38.3 42.6 L41.7 42.6 L41.2 15.6 Z" />
          <path d="M50.4 17.8 L46.8 43.2 L43.6 42.8 L48.8 17.5 Z" />
          <path d="M59.4 23.2 L51.8 44 L48.8 43.2 L58.2 22.8 Z" />
          {/* Oval crown base */}
          <ellipse
            cx="40"
            cy="45.2"
            rx="12.5"
            ry="3.6"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="2.3"
          />
          {/* Wordmark */}
          <text
            x="40"
            y="63"
            textAnchor="middle"
            fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
            fontSize="11.5"
            fontWeight="700"
            letterSpacing="2.2"
          >
            ROLEX
          </text>
        </g>
      </svg>
    );
  }

  // PATEK PHILIPPE — Iconic Calatrava Cross + PATEK PHILIPPE
  if (key.includes("patek")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Patek Philippe"
      >
        <GoldDefs id={gradId} />
        <g
          fill={`url(#${gradId})`}
          stroke={`url(#${gradId})`}
          strokeLinejoin="round"
        >
          {/* Calatrava Cross — 4 symmetric fleur-de-lis arms */}
          {[0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 40 31)`}>
              <path
                d="M40 31 L37.8 21.5 C35 22 33.4 20.5 34.2 18.4 C35 16.4 37.5 17 38.4 19 C38.5 15.8 39.2 13.5 40 12.2 C40.8 13.5 41.5 15.8 41.6 19 C42.5 17 45 16.4 45.8 18.4 C46.6 20.5 45 22 42.2 21.5 Z"
                strokeWidth="0.6"
              />
            </g>
          ))}
          <circle cx="40" cy="31" r="2.2" fill="#050506" strokeWidth="1.2" />
        </g>
        <text
          x="40"
          y="60"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="1.1"
        >
          PATEK PHILIPPE
        </text>
        <text
          x="40"
          y="68"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="5.2"
          letterSpacing="2.2"
          opacity="0.85"
        >
          GENEVE
        </text>
      </svg>
    );
  }

  // RICHARD MILLE — Sculpted Tonneau Frame + RM / RICHARD MILLE
  if (key.includes("richard") || key === "rm") {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Richard Mille"
      >
        <GoldDefs id={gradId} />
        {/* Subtle tonneau watch-case crest outline */}
        <path
          d="M27 14 C33 11 47 11 53 14 C57 22 57 38 53 46 C47 49 33 49 27 46 C23 38 23 22 27 14 Z"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.6"
          opacity="0.85"
        />
        {/* 4 spline screws */}
        <circle cx="29" cy="17.5" r="1.1" fill={`url(#${gradId})`} />
        <circle cx="51" cy="17.5" r="1.1" fill={`url(#${gradId})`} />
        <circle cx="29" cy="42.5" r="1.1" fill={`url(#${gradId})`} />
        <circle cx="51" cy="42.5" r="1.1" fill={`url(#${gradId})`} />
        <text
          x="40"
          y="35"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          fontSize="16"
          fontWeight="800"
          letterSpacing="1.2"
        >
          RM
        </text>
        <text
          x="40"
          y="61"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          fontSize="6.7"
          fontWeight="700"
          letterSpacing="1.4"
        >
          RICHARD MILLE
        </text>
      </svg>
    );
  }

  // AUDEMARS PIGUET — Iconic AP Monogram inside octagonal Royal Oak bezel hint
  if (key.includes("audemars") || key === "ap") {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Audemars Piguet"
      >
        <GoldDefs id={gradId} />
        {/* Royal Oak Octagon */}
        <polygon
          points="31,11 49,11 60,22 60,40 49,51 31,51 20,40 20,22"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.4"
          opacity="0.7"
        />
        <text
          x="40"
          y="38"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
          fontSize="21"
          fontWeight="700"
          letterSpacing="1"
        >
          AP
        </text>
        <text
          x="40"
          y="63"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="6.1"
          fontWeight="600"
          letterSpacing="1.2"
        >
          AUDEMARS PIGUET
        </text>
      </svg>
    );
  }

  // IWC SCHAFFHAUSEN
  if (key.includes("iwc")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="IWC Schaffhausen"
      >
        <GoldDefs id={gradId} />
        <text
          x="40"
          y="42"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Playfair Display', 'Cinzel', Georgia, serif"
          fontSize="24"
          fontWeight="700"
          letterSpacing="2"
        >
          IWC
        </text>
        <line
          x1="18"
          y1="48"
          x2="62"
          y2="48"
          stroke={`url(#${gradId})`}
          strokeWidth="0.8"
          opacity="0.7"
        />
        <text
          x="40"
          y="58"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="6.2"
          letterSpacing="1.6"
        >
          SCHAFFHAUSEN
        </text>
      </svg>
    );
  }

  // F.P. JOURNE
  if (key.includes("journe")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="F.P. Journe"
      >
        <GoldDefs id={gradId} />
        <text
          x="40"
          y="36"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="1.2"
        >
          F.P.JOURNE
        </text>
        <line
          x1="20"
          y1="42"
          x2="60"
          y2="42"
          stroke={`url(#${gradId})`}
          strokeWidth="0.7"
          opacity="0.75"
        />
        <text
          x="40"
          y="53"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
          fontStyle="italic"
          fontSize="9"
          letterSpacing="0.5"
        >
          Invenit et Fecit
        </text>
      </svg>
    );
  }

  // CARTIER — Iconic Script Wordmark + Double-C Motif
  if (key.includes("cartier")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Cartier"
      >
        <GoldDefs id={gradId} />
        {/* Interlocked double-C emblem */}
        <g
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M39 20 A8.5 8.5 0 1 0 39 34" />
          <path d="M41 20 A8.5 8.5 0 1 1 41 34" />
        </g>
        <text
          x="40"
          y="56"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Dancing Script', 'Cormorant Garamond', Georgia, cursive"
          fontSize="21"
          fontWeight="700"
        >
          Cartier
        </text>
      </svg>
    );
  }

  // HERMÈS — Iconic H Crest + HERMÈS PARIS
  if (key.includes("herm")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Hermès"
      >
        <GoldDefs id={gradId} />
        {/* Iconic H equestrian emblem */}
        <g
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="square"
        >
          <path d="M29 14 L29 38 M51 14 L51 38 M29 26 L51 26" />
          <path d="M25 14 L33 14 M47 14 L55 14 M25 38 L33 38 M47 38 L55 38" strokeWidth="1.6" />
        </g>
        <text
          x="40"
          y="55"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="2"
        >
          HERMÈS
        </text>
        <text
          x="40"
          y="65"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="6"
          letterSpacing="2.8"
          opacity="0.85"
        >
          PARIS
        </text>
      </svg>
    );
  }

  // LORO PIANA — Heraldic Shield + Loro Piana Serif
  if (key.includes("loro")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Loro Piana"
      >
        <GoldDefs id={gradId} />
        {/* Heraldic Crest Shield */}
        <path
          d="M30 14 L50 14 L50 28 C50 35 45 40 40 42 C35 40 30 35 30 28 Z"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.6"
        />
        <text
          x="40"
          y="31"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Playfair Display', Georgia, serif"
          fontStyle="italic"
          fontSize="12"
          fontWeight="700"
        >
          LP
        </text>
        <text
          x="40"
          y="58"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Playfair Display', 'Cormorant Garamond', Georgia, serif"
          fontSize="11.5"
          fontWeight="600"
          letterSpacing="0.4"
        >
          Loro Piana
        </text>
      </svg>
    );
  }

  // VAN CLEEF & ARPELS — Iconic Alhambra 4-leaf Clover + VCA
  if (key.includes("van cleef") || key === "vca") {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Van Cleef & Arpels"
      >
        <GoldDefs id={gradId} />
        {/* Alhambra Quatrefoil Motif */}
        <g fill="none" stroke={`url(#${gradId})`} strokeWidth="1.9">
          <path d="M40 13 C45 13 48 18 44 23 C49 19 54 22 54 27 C54 32 49 35 44 31 C48 36 45 41 40 41 C35 41 32 36 36 31 C31 35 26 32 26 27 C26 22 31 19 36 23 C32 18 35 13 40 13 Z" />
        </g>
        <circle cx="40" cy="27" r="2.2" fill={`url(#${gradId})`} />
        <text
          x="40"
          y="57"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
          fontSize="11"
          fontWeight="700"
          letterSpacing="2.4"
        >
          VCA
        </text>
        <text
          x="40"
          y="66"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="6.4"
          letterSpacing="0.8"
          opacity="0.85"
        >
          Van Cleef &amp; Arpels
        </text>
      </svg>
    );
  }

  // BVLGARI — Classical Roman Chiselled Wordmark
  if (key.includes("bvlgari") || key.includes("bulgari") || key.includes("blvgari")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Bvlgari"
      >
        <GoldDefs id={gradId} />
        <line
          x1="14"
          y1="30"
          x2="66"
          y2="30"
          stroke={`url(#${gradId})`}
          strokeWidth="0.8"
          opacity="0.7"
        />
        <text
          x="40"
          y="44"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="2"
        >
          BVLGARI
        </text>
        <line
          x1="14"
          y1="50"
          x2="66"
          y2="50"
          stroke={`url(#${gradId})`}
          strokeWidth="0.8"
          opacity="0.7"
        />
        <text
          x="40"
          y="60"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="5.6"
          letterSpacing="2.6"
          opacity="0.8"
        >
          ROMA
        </text>
      </svg>
    );
  }

  // WHOOP
  if (key.includes("whoop")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Whoop"
      >
        <GoldDefs id={gradId} />
        <text
          x="40"
          y="44"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          fontSize="13"
          fontWeight="800"
          letterSpacing="2.2"
        >
          WHOOP
        </text>
      </svg>
    );
  }

  // OMEGA
  if (key.includes("omega")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Omega"
      >
        <GoldDefs id={gradId} />
        <text
          x="40"
          y="38"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Playfair Display', Georgia, serif"
          fontSize="26"
          fontWeight="600"
        >
          Ω
        </text>
        <text
          x="40"
          y="58"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="2.2"
        >
          OMEGA
        </text>
      </svg>
    );
  }

  // HUBLOT
  if (key.includes("hublot")) {
    return (
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
        aria-label="Hublot"
      >
        <GoldDefs id={gradId} />
        <text
          x="40"
          y="39"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="25"
          fontWeight="700"
        >
          H
        </text>
        <text
          x="40"
          y="58"
          textAnchor="middle"
          fill={`url(#${gradId})`}
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="2.4"
        >
          HUBLOT
        </text>
      </svg>
    );
  }

  // Generic luxury monogram crest fallback for any future brand
  const initials = brand
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <svg
      viewBox="0 0 80 80"
      className="w-12 h-12 sm:w-14 sm:h-14 select-none transition-transform duration-300 group-hover:scale-110"
      aria-label={brand}
    >
      <GoldDefs id={gradId} />
      <circle
        cx="40"
        cy="32"
        r="16"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
        opacity="0.7"
      />
      <text
        x="40"
        y="38"
        textAnchor="middle"
        fill={`url(#${gradId})`}
        fontFamily="'Cinzel', 'Playfair Display', Georgia, serif"
        fontSize="16"
        fontWeight="700"
        letterSpacing="1.2"
      >
        {initials || "KB"}
      </text>
      <text
        x="40"
        y="61"
        textAnchor="middle"
        fill={`url(#${gradId})`}
        fontFamily="'Cinzel', Georgia, serif"
        fontSize="7"
        fontWeight="600"
        letterSpacing="1.2"
      >
        {brand.slice(0, 12).toUpperCase()}
      </text>
    </svg>
  );
};

export default BrandLogoMark;
