// Realistic part art (Wiring view) — ported from OhmBase Redesign/prototype/proto-theme.jsx.
// Each component draws in its local frame; pin anchors (library) sit on the drawn leads.

export const RESISTOR_BANDS: Record<string, [string, string, string]> = {
  '100ohm': ['#8C4A2F', '#1F1F1F', '#1F1F1F'],
  '220ohm': ['#C0392B', '#C0392B', '#8C4A2F'],
  '330ohm': ['#E0732C', '#E0732C', '#8C4A2F'],
  '1kohm': ['#8C4A2F', '#1F1F1F', '#C0392B'],
  '10kohm': ['#8C4A2F', '#1F1F1F', '#E0732C'],
};

export const LED_COLORS: Record<string, string> = {
  red: '#D94F3D',
  green: '#3E8E5A',
  yellow: '#E0A23C',
  blue: '#4178B8',
};

/** Board art (300x210, top-left origin). Pin dots are overlaid by CircuitCanvas. */
export function UnoArt({ sim = false, label = 'UNO' }: { sim?: boolean; label?: string }) {
  return (
    <g>
      <rect x="0" y="0" width="300" height="210" fill="#0E7C86" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />
      <rect x="-8" y="28" width="44" height="34" fill="#AEB6B8" stroke="#8A9295" />
      <rect x="-8" y="148" width="38" height="30" fill="#2C2C2C" />
      <rect x="36" y="6" width="240" height="14" fill="#222" />
      <rect x="36" y="190" width="240" height="14" fill="#222" />
      <rect x="100" y="120" width="130" height="32" fill="#1E1E1E" />
      <text x="150" y="80" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="22" fill="#EAF4F2">
        {label}
      </text>
      <text x="150" y="98" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">
        DIGITAL
      </text>
      <rect x="252" y="60" width="10" height="6" fill={sim ? '#8BE06B' : '#3E5E55'} />
      {sim && <rect x="248" y="56" width="18" height="14" fill="#8BE06B" opacity="0.3" />}
      <circle cx="262" cy="38" r="8" fill="#C0392B" stroke="rgba(0,0,0,0.25)" />
    </g>
  );
}

/** Resistor art (center origin; leads at x=±45). */
export function ResistorArt({ value = '220ohm' }: { value?: string }) {
  const bands = RESISTOR_BANDS[value] ?? RESISTOR_BANDS['220ohm']!;
  return (
    <g>
      <line x1="-45" y1="0" x2="45" y2="0" stroke="#9A9A93" strokeWidth="3" />
      <rect x="-30" y="-11" width="60" height="22" fill="#E8C9A0" stroke="#C7A87E" />
      <rect x="-21" y="-11" width="6" height="22" fill={bands[0]} />
      <rect x="-10" y="-11" width="6" height="22" fill={bands[1]} />
      <rect x="1" y="-11" width="6" height="22" fill={bands[2]} />
      <rect x="16" y="-11" width="6" height="22" fill="#C9A84C" />
    </g>
  );
}

/** LED art (origin = bulb center; leads down to y=44). */
export function LedArt({ color = 'red', lit = false }: { color?: string; lit?: boolean }) {
  const c = LED_COLORS[color] ?? LED_COLORS['red']!;
  return (
    <g>
      {lit && <circle cx="0" cy="-14" r="36" fill={c} opacity="0.16" />}
      {lit && <circle cx="0" cy="-14" r="21" fill={c} opacity="0.3" />}
      <line x1="-7" y1="18" x2="-7" y2="44" stroke="#9A9A93" strokeWidth="3" />
      <line x1="7" y1="18" x2="7" y2="36" stroke="#9A9A93" strokeWidth="3" />
      <rect x="-15" y="12" width="30" height="8" fill={lit ? c : '#B8453A'} opacity="0.9" />
      <path d="M -13 12 V -14 A 13 13 0 0 1 13 -14 V 12 Z" fill={c} opacity={lit ? 1 : 0.8} />
      <path d="M -7 -2 V -13 A 7 8 0 0 1 5 -18" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.5" strokeLinecap="round" />
    </g>
  );
}

/** Piezo buzzer art (origin = body center; leads down to y=44). */
export function BuzzerArt({ beeping = false }: { beeping?: boolean }) {
  return (
    <g>
      <line x1="-14" y1="20" x2="-14" y2="44" stroke="#9A9A93" strokeWidth="3" />
      <line x1="14" y1="20" x2="14" y2="44" stroke="#9A9A93" strokeWidth="3" />
      <circle cx="0" cy="0" r="26" fill="#1F1F1F" stroke="rgba(0,0,0,0.3)" strokeWidth="2" />
      <circle cx="0" cy="0" r="5" fill="#0A0A0A" stroke="#3A3A3A" />
      <text x="16" y="-18" fontFamily="monospace" fontSize="12" fontWeight="700" fill="#6B6557">
        +
      </text>
      {beeping && (
        <g stroke="#B0762B" strokeWidth="2.5" fill="none" strokeLinecap="round" className="ob-pulse">
          <path d="M 32 -11 A 15 15 0 0 1 32 11" />
          <path d="M 40 -18 A 24 24 0 0 1 40 18" />
        </g>
      )}
    </g>
  );
}

/** Capacitor art (center origin; leads at x=±22). */
export function CapacitorArt() {
  return (
    <g>
      <line x1="-22" y1="0" x2="-7" y2="0" stroke="#9A9A93" strokeWidth="3" />
      <line x1="22" y1="0" x2="7" y2="0" stroke="#9A9A93" strokeWidth="3" />
      <ellipse cx="0" cy="-2" rx="16" ry="18" fill="#C7843B" stroke="#9A5F20" />
      <text x="0" y="2" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#3A2410">
        104
      </text>
    </g>
  );
}

/** Push button art (center origin; terminals at x=±34). */
export function ButtonArt({ pressed = false }: { pressed?: boolean }) {
  const legs: Array<[number, number]> = [
    [-34, -14],
    [-34, 14],
    [34, -14],
    [34, 14],
  ];
  return (
    <g>
      {legs.map(([lx, ly], i) => (
        <line key={i} x1={lx > 0 ? 28 : -28} y1={ly} x2={lx} y2={ly} stroke="#9A9A93" strokeWidth="3" />
      ))}
      <rect x="-28" y="-28" width="56" height="56" fill="#3E4347" stroke="rgba(0,0,0,0.3)" />
      <circle cx="0" cy="0" r={pressed ? 14.5 : 16} fill={pressed ? '#15181B' : '#23282C'} stroke="#15181B" strokeWidth="2" />
      {!pressed && <circle cx="-5" cy="-5" r="4" fill="#4A5258" opacity="0.7" />}
    </g>
  );
}
