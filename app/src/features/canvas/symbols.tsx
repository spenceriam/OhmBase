// Schematic symbols (Schematic view). Terminals sit on the same library pin anchors as the
// realistic art, so the same nets render correctly in both projections (BUILD_SPEC §2).

const STROKE = '#3B3630';

export function BoardSymbol() {
  return (
    <g>
      <rect x="0" y="0" width="300" height="210" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.5" />
      <text x="150" y="110" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="16" fill={STROKE}>
        ARDUINO UNO
      </text>
    </g>
  );
}

/** Resistor zig-zag (IEEE), leads to x=±45. */
export function ResistorSymbol() {
  return (
    <g fill="none" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <line x1="-45" y1="0" x2="-24" y2="0" />
      <polyline points="-24,0 -18,-8 -6,8 6,-8 18,8 24,0" />
      <line x1="24" y1="0" x2="45" y2="0" />
    </g>
  );
}

/** LED diode glyph; anode lead at (-7,44), cathode lead at (7,44). */
export function LedSymbol({ color = '#D94F3D' }: { color?: string }) {
  return (
    <g stroke={STROKE} strokeWidth="2" fill="none" strokeLinejoin="round">
      <line x1="-7" y1="44" x2="-7" y2="6" />
      <line x1="7" y1="44" x2="7" y2="6" />
      <polygon points="-7,6 7,6 0,-8" fill={color} stroke={STROKE} />
      <line x1="-9" y1="-8" x2="9" y2="-8" />
      <line x1="6" y1="-12" x2="12" y2="-18" />
      <line x1="10" y1="-12" x2="16" y2="-18" />
    </g>
  );
}

/** Piezo buzzer; terminals at x=±14 down to y=44. */
export function BuzzerSymbol() {
  return (
    <g stroke={STROKE} strokeWidth="2" fill="none" strokeLinejoin="round">
      <line x1="-14" y1="44" x2="-14" y2="14" />
      <line x1="14" y1="44" x2="14" y2="14" />
      <path d="M -16 14 H 16 L 10 -10 H -10 Z" fill="#FFFFFF" />
      <text x="0" y="6" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="10" fill={STROKE} stroke="none">
        BZ
      </text>
    </g>
  );
}

/** Capacitor; terminals at x=±22. */
export function CapacitorSymbol() {
  return (
    <g stroke={STROKE} strokeWidth="2" fill="none" strokeLinecap="round">
      <line x1="-22" y1="0" x2="-4" y2="0" />
      <line x1="4" y1="0" x2="22" y2="0" />
      <line x1="-4" y1="-12" x2="-4" y2="12" />
      <line x1="4" y1="-12" x2="4" y2="12" />
    </g>
  );
}

/** Push button; terminals at x=±34. */
export function ButtonSymbol() {
  return (
    <g stroke={STROKE} strokeWidth="2" fill="none" strokeLinecap="round">
      <line x1="-34" y1="0" x2="-12" y2="0" />
      <line x1="34" y1="0" x2="12" y2="0" />
      <circle cx="-12" cy="0" r="2" fill={STROKE} />
      <circle cx="12" cy="0" r="2" fill={STROKE} />
      <line x1="-14" y1="-10" x2="14" y2="-18" />
      <line x1="0" y1="-15" x2="0" y2="-24" />
    </g>
  );
}
