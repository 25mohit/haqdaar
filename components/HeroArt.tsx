/**
 * The hero's focal image.
 *
 * It is inline SVG rather than a file for one reason that matters more here than on most
 * sites: this audience is on a slow connection and a cheap phone, and the page-weight
 * measurements in docs/architecture.md show how quickly bytes on this page add up. An inline vector
 * costs no request, adds about 2 KB to a document that is already being sent, scales to
 * any screen, and — unlike a raster illustration — recolours itself correctly in both
 * themes because every fill is a palette token.
 *
 * What it draws is the artefact the product actually produces: a sheet of paper with a
 * scheme, an amount, and a list of documents on it, stamped. Not an abstract, not a stock
 * illustration of a smiling person — the thing you walk out of the office with.
 *
 * `aria-hidden` throughout: the heading and body text beside it carry the whole message,
 * and a screen-reader description of a decorative drawing would only add noise.
 */
export default function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 420"
      role="presentation"
      aria-hidden="true"
      className={className}
      style={{ width: "100%", height: "auto" }}
    >
      {/* Warm ground, so the sheets have something to sit on rather than floating. */}
      <circle cx="252" cy="196" r="180" fill="var(--terracotta-soft)" />
      <circle cx="252" cy="196" r="180" fill="var(--accent-soft)" opacity="0.5" />

      {/* The sheet behind, fanned out — a stack, because there is never only one form. */}
      <g transform="rotate(-7 240 210)">
        <rect
          x="96"
          y="66"
          width="266"
          height="316"
          rx="18"
          fill="var(--surface)"
          stroke="var(--border-strong)"
          strokeWidth="2"
        />
      </g>

      {/* The sheet in front. */}
      <g transform="rotate(3 240 210)">
        <rect
          x="110"
          y="56"
          width="266"
          height="316"
          rx="18"
          fill="var(--surface)"
          stroke="var(--border-strong)"
          strokeWidth="2"
        />

        {/* Header band: the scheme name and the outcome rail that the real card carries. */}
        <path
          d="M110 74a18 18 0 0 1 18-18h230a18 18 0 0 1 18 18v46H110z"
          fill="var(--granted-soft)"
        />
        <rect x="110" y="56" width="8" height="64" fill="var(--granted-rail)" />
        <rect x="136" y="74" width="150" height="12" rx="6" fill="var(--granted)" opacity="0.85" />
        <rect x="136" y="96" width="96" height="10" rx="5" fill="var(--granted)" opacity="0.45" />

        {/* The amount — the one number a person is looking for. */}
        <text
          x="136"
          y="176"
          fill="var(--text)"
          fontSize="38"
          fontWeight="800"
          fontFamily="var(--font-display), var(--font-script-stack)"
        >
          ₹500
        </text>
        <rect x="136" y="192" width="112" height="9" rx="4.5" fill="var(--text-faint)" opacity="0.4" />

        {/* The document checklist: a ticked row, then rows waiting to be ticked. */}
        {[236, 274, 312].map((y, i) => (
          <g key={y}>
            <rect
              x="136"
              y={y}
              width="22"
              height="22"
              rx="7"
              fill={i === 0 ? "var(--accent-fill)" : "none"}
              stroke={i === 0 ? "none" : "var(--border-strong)"}
              strokeWidth="2"
            />
            {i === 0 && (
              <path
                d="m141.5 247 4.5 4.5 8-8.5"
                fill="none"
                stroke="var(--accent-text)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <rect
              x="170"
              y={y + 6}
              width={i === 0 ? 148 : i === 1 ? 122 : 96}
              height="10"
              rx="5"
              fill="var(--text-faint)"
              opacity={i === 0 ? 0.55 : 0.32}
            />
          </g>
        ))}
      </g>

      {/*
        The stamp. A round seal overlapping the sheet's corner is the visual shorthand,
        everywhere in India, for "this has been checked" — which is precisely the claim
        the product is built around (every rule traces to a source, with a date).
      */}
      <g transform="rotate(-12 372 316)">
        <circle cx="372" cy="316" r="52" fill="var(--accent-fill)" />
        <circle
          cx="372"
          cy="316"
          r="43"
          fill="none"
          stroke="var(--accent-text)"
          strokeWidth="2"
          opacity="0.5"
        />
        <text
          x="372"
          y="333"
          textAnchor="middle"
          fill="var(--accent-text)"
          fontSize="44"
          fontWeight="800"
          fontFamily="var(--font-display), var(--font-script-stack)"
        >
          ₹
        </text>
      </g>
    </svg>
  );
}
