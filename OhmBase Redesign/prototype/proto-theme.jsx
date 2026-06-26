// proto-theme.jsx — squared-off Soft Maker theme, icons, part art, wiring data
// All corners 0px per decision. Accent switchable; default terracotta.

const ACCENTS = {
  terracotta: { name: 'Terracotta', accent: '#C25E3E', soft: '#F6E3DA', deep: '#9E4A2F' },
  honey:      { name: 'Honey amber', accent: '#C98A2B', soft: '#F4E6CC', deep: '#A06B1B' },
  sage:       { name: 'Sage', accent: '#5E7D54', soft: '#E6ECE1', deep: '#48613F' },
  teal:       { name: 'Warm teal', accent: '#1D6A6A', soft: '#DCEAE6', deep: '#14514F' },
  copper:     { name: 'Copper', accent: '#A8652F', soft: '#F0E1CF', deep: '#844C1F' },
};

function makeTheme(accentKey, fontKey) {
  const a = ACCENTS[accentKey] || ACCENTS.terracotta;
  const f = UI_FONTS[fontKey] || UI_FONTS.hanken;
  return {
    bg: '#FAF6EE', panel: '#FFFFFF', panelBorder: '#E5DCC9', canvas: '#FDFBF5',
    ink: '#3B3630', inkSoft: '#8A8174', faint: '#B5AC9C',
    accent: a.accent, accentSoft: a.soft, accentDeep: a.deep, accentInk: '#FFFFFF',
    ok: '#3E8E5A', okSoft: '#E2F0E5', warn: '#B0762B', err: '#9E3325', errSoft: '#FBEAE7',
    head: f.head, body: f.body, mono: "'IBM Plex Mono', monospace",
    shadow: '0 2px 10px rgba(80,60,30,0.10)', shadowBig: '0 14px 40px rgba(70,50,20,0.16)',
  };
}

const UI_FONTS = {
  hanken:    { name: 'Hanken Grotesk', head: "'Archivo', sans-serif", body: "'Hanken Grotesk', sans-serif" },
  schibsted: { name: 'Schibsted',      head: "'Schibsted Grotesk', sans-serif", body: "'Schibsted Grotesk', sans-serif" },
  source:    { name: 'Source Sans',    head: "'Source Sans 3', sans-serif", body: "'Source Sans 3', sans-serif" },
  publicsans:{ name: 'Public Sans',    head: "'Public Sans', sans-serif", body: "'Public Sans', sans-serif" },
  atkinson:  { name: 'Atkinson',       head: "'Atkinson Hyperlegible Next', sans-serif", body: "'Atkinson Hyperlegible Next', sans-serif" },
};

/* ---------- icons ---------- */
function PIc({ d, size = 16, sw = 1.6, style, fill = 'none' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" style={style}>
      <path d={d} fill={fill} stroke={fill === 'none' ? 'currentColor' : 'none'} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"></path>
    </svg>
  );
}
const P_ICONS = {
  play: 'M6 4 L16 10 L6 16 Z',
  stop: 'M5.5 5.5 H14.5 V14.5 H5.5 Z',
  spark: 'M10 2 L11.8 8.2 L18 10 L11.8 11.8 L10 18 L8.2 11.8 L2 10 L8.2 8.2 Z',
  undo: 'M7 4 L3 8 L7 12 M3 8 H13 a4 4 0 0 1 0 8 H9',
  redo: 'M13 4 L17 8 L13 12 M17 8 H7 a4 4 0 0 0 0 8 H11',
  folder: 'M2.5 5 a1.5 1.5 0 0 1 1.5-1.5 H8 L10 6 H16 a1.5 1.5 0 0 1 1.5 1.5 V14.5 a1.5 1.5 0 0 1-1.5 1.5 H4 a1.5 1.5 0 0 1-1.5-1.5 Z',
  export: 'M10 13 V3 M6 7 L10 3 L14 7 M4 13 V16 H16 V13',
  search: 'M12.5 12.5 L17 17 M3 8.5 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0-11 0',
  plus: 'M10 4 V16 M4 10 H16',
  minus: 'M4 10 H16',
  chip: 'M6 6 H14 V14 H6 Z M8 6 V3 M12 6 V3 M8 17 V14 M12 17 V14 M6 8 H3 M6 12 H3 M17 8 H14 M17 12 H14',
  wire: 'M3 15 C7 15 7 5 11 5 L17 5 M14.5 2.5 L17 5 L14.5 7.5',
  check: 'M4 10.5 L8.5 15 L16 5.5',
  x: 'M5 5 L15 15 M15 5 L5 15',
  chevR: 'M7 4 L13 10 L7 16',
  chevL: 'M13 4 L7 10 L13 16',
  chevD: 'M4 7 L10 13 L16 7',
  code: 'M7 6 L3 10 L7 14 M13 6 L17 10 L13 14',
  clock: 'M10 5.5 V10 L13 12 M10 2.5 a7.5 7.5 0 1 0 0 15 a7.5 7.5 0 1 0 0-15',
  gear: 'M10 6.5 a3.5 3.5 0 1 0 0 7 a3.5 3.5 0 1 0 0-7 M10 2 V4 M10 16 V18 M2 10 H4 M16 10 H18 M4.3 4.3 L5.7 5.7 M14.3 14.3 L15.7 15.7 M15.7 4.3 L14.3 5.7 M5.7 14.3 L4.3 15.7',
  send: 'M3 10 L17 4 L12 17 L9.5 11 Z',
  copy: 'M7 7 H16 V16 H7 Z M4 13 V4 H13',
  probe: 'M4 16 L10 10 M10 10 L14 6 a2.2 2.2 0 1 1 3 3 L13 13 Z',
  doc: 'M5 2.5 H12 L15.5 6 V17.5 H5 Z M12 2.5 V6 H15.5',
  grid: 'M3 7.5 H17 M3 12.5 H17 M7.5 3 V17 M12.5 3 V17',
  book: 'M10 4.5 C8 3 5 3 3 4 V15.5 c2-1 5-1 7 .5 c2-1.5 5-1.5 7-.5 V4 c-2-1-5-1-7 .5 Z M10 4.5 V16',
};
function PIcon({ name, size, sw, style, fill }) { return <PIc d={P_ICONS[name]} size={size} sw={sw} style={style} fill={fill}></PIc>; }

function RobotBubbleIcon({ size = 26, color = '#FFFFFF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26">
      <path d="M3 4 H23 V19 H10 L5 23 V19 H3 Z" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round"></path>
      <rect x="8" y="9.5" width="10" height="6.5" fill="none" stroke={color} strokeWidth="1.6"></rect>
      <circle cx="11" cy="12.7" r="1.1" fill={color}></circle>
      <circle cx="15" cy="12.7" r="1.1" fill={color}></circle>
      <line x1="13" y1="7" x2="13" y2="9.5" stroke={color} strokeWidth="1.6"></line>
      <circle cx="13" cy="6.4" r="1" fill={color}></circle>
    </svg>
  );
}

function Wordmark({ t, size = 20 }) {
  return (
    <span style={{ fontFamily: t.head, fontWeight: 800, fontSize: size, letterSpacing: -0.4, color: t.ink, display: 'inline-flex', alignItems: 'baseline' }}>
      <span style={{ color: t.accent, fontSize: size * 1.06 }}>Ω</span>hmBase
    </span>
  );
}

/* ---------- part art ---------- */
function pPinRow(x, y, n, pitch) {
  const pins = [];
  for (let i = 0; i < n; i++) pins.push(<rect key={i} x={x + i * pitch} y={y} width={4.4} height={4.4} fill="#C9A84C"></rect>);
  return <g>{pins}</g>;
}
function PUno({ x = 0, y = 0, sim = false }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x="0" y="0" width="300" height="210" rx="8" fill="#0E7C86" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5"></rect>
      <rect x="-8" y="28" width="44" height="34" fill="#AEB6B8" stroke="#8A9295"></rect>
      <rect x="-8" y="148" width="38" height="30" fill="#2C2C2C"></rect>
      <rect x="52" y="6" width="196" height="16" fill="#222"></rect>
      {pPinRow(58, 12, 14, 13.4)}
      <rect x="52" y="188" width="110" height="16" fill="#222"></rect>
      {pPinRow(58, 194, 8, 13)}
      <rect x="172" y="188" width="82" height="16" fill="#222"></rect>
      {pPinRow(178, 194, 6, 13)}
      <rect x="100" y="120" width="130" height="32" fill="#1E1E1E"></rect>
      <text x="150" y="78" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="22" fill="#EAF4F2">UNO</text>
      <text x="150" y="96" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">DIGITAL</text>
      <text x="105" y="182" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">POWER</text>
      <text x="214" y="182" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">ANALOG</text>
      <rect x="252" y="60" width="10" height="6" fill={sim ? '#8BE06B' : '#3E5E55'}></rect>
      {sim && <rect x="248" y="56" width="18" height="14" fill="#8BE06B" opacity="0.3"></rect>}
      <text x="276" y="67" fontFamily="monospace" fontSize="8" fill="#BFD8D4">ON</text>
      <circle cx="262" cy="32" r="8" fill="#C0392B" stroke="rgba(0,0,0,0.25)"></circle>
    </g>
  );
}
function PLed({ x = 0, y = 0, lit = false, color = '#D94F3D' }) {
  return (
    <g transform={`translate(${x},${y})`}>
      {lit && <circle cx="0" cy="-14" r="36" fill={color} opacity="0.16"></circle>}
      {lit && <circle cx="0" cy="-14" r="21" fill={color} opacity="0.30"></circle>}
      <line x1="-7" y1="18" x2="-7" y2="44" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="7" y1="18" x2="7" y2="36" stroke="#9A9A93" strokeWidth="3"></line>
      <rect x="-15" y="12" width="30" height="8" fill={lit ? color : '#B8453A'} opacity="0.9"></rect>
      <path d="M -13 12 V -14 A 13 13 0 0 1 13 -14 V 12 Z" fill={color} opacity={lit ? 1 : 0.8}></path>
      <path d="M -7 -2 V -13 A 7 8 0 0 1 5 -18" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.5" strokeLinecap="round"></path>
    </g>
  );
}
function PResistor({ x = 0, y = 0, bands = ['#C0392B', '#C0392B', '#8C4A2F'] }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="-45" y1="0" x2="45" y2="0" stroke="#9A9A93" strokeWidth="3"></line>
      <rect x="-30" y="-11" width="60" height="22" rx="10" fill="#E8C9A0" stroke="#C7A87E"></rect>
      <rect x="-21" y="-11" width="6" height="22" fill={bands[0]}></rect>
      <rect x="-10" y="-11" width="6" height="22" fill={bands[1]}></rect>
      <rect x="1" y="-11" width="6" height="22" fill={bands[2]}></rect>
      <rect x="16" y="-11" width="6" height="22" fill="#C9A84C"></rect>
    </g>
  );
}
function PButton({ x = 0, y = 0, pressed = false }) {
  return (
    <g transform={`translate(${x},${y})`} style={{ cursor: 'pointer' }}>
      {[[-34, -14], [-34, 14], [34, -14], [34, 14]].map(([lx, ly], i) => (
        <line key={i} x1={lx > 0 ? 28 : -28} y1={ly} x2={lx} y2={ly} stroke="#9A9A93" strokeWidth="3"></line>
      ))}
      <rect x="-28" y="-28" width="56" height="56" rx="4" fill="#3E4347" stroke="rgba(0,0,0,0.3)"></rect>
      <circle cx="0" cy="0" r={pressed ? 14.5 : 16} fill={pressed ? '#15181B' : '#23282C'} stroke="#15181B" strokeWidth="2"></circle>
      {!pressed && <circle cx="-5" cy="-5" r="4" fill="#4A5258" opacity="0.7"></circle>}
    </g>
  );
}

function PBuzzer({ x = 0, y = 0, ghost = false, beeping = false }) {
  return (
    <g transform={`translate(${x},${y})`} opacity={ghost ? 0.6 : 1}>
      <line x1="-14" y1="20" x2="-14" y2="44" stroke="#9A9A93" strokeWidth="3" strokeDasharray={ghost ? '4 4' : 'none'}></line>
      <line x1="14" y1="20" x2="14" y2="44" stroke="#9A9A93" strokeWidth="3" strokeDasharray={ghost ? '4 4' : 'none'}></line>
      <circle cx="0" cy="0" r="26" fill={ghost ? 'rgba(31,31,31,0.55)' : '#1F1F1F'} stroke={ghost ? '#8A8174' : 'rgba(0,0,0,0.3)'} strokeWidth="2" strokeDasharray={ghost ? '6 5' : 'none'}></circle>
      <circle cx="0" cy="0" r="5" fill="#0A0A0A" stroke="#3A3A3A"></circle>
      <text x="16" y="-18" fontFamily="monospace" fontSize="12" fontWeight="700" fill="#6B6557">+</text>
      {beeping && (
        <g stroke="#B0762B" strokeWidth="2.5" fill="none" strokeLinecap="round" className="ob-pulse">
          <path d="M 32 -11 A 15 15 0 0 1 32 11"></path>
          <path d="M 40 -18 A 24 24 0 0 1 40 18"></path>
        </g>
      )}
    </g>
  );
}

// buzzer edit-scenario wiring (BZ1 at 660,300): D8 → + leg · − leg → GND
const BUZZ_ROUTE = {
  sig: 'M180,156 V64 H722 V362 H674 V344',
  gnd: 'M646,344 V442 H567',
};
const BUZZ_COLOR = '#7E57A0';
const BUZZ_NET = { id: 'buzz', label: 'D8 → BZ1 · BZ1 → GND', sub: 'signal · violet (tone output)' };

/* ---------- demo circuit: Button → LED ----------
   parts: UNO (40,150) · R1 (430,170) · LED1 (560,140) · SW1 (430,300)
   nets (electrically): D13→R1, R1→LED1, LED1→GND, SW1→GND, SW1→D2 (INPUT_PULLUP)
*/
const RESISTOR_BANDS = {
  '100 Ω': ['#8C4A2F', '#1F1F1F', '#1F1F1F'],
  '220 Ω': ['#C0392B', '#C0392B', '#8C4A2F'],
  '330 Ω': ['#E0732C', '#E0732C', '#8C4A2F'],
  '1 kΩ': ['#8C4A2F', '#1F1F1F', '#C0392B'],
  '10 kΩ': ['#8C4A2F', '#1F1F1F', '#E0732C'],
};
const LED_COLORS = { Red: '#D94F3D', Green: '#3E8E5A', Yellow: '#E0A23C', Blue: '#4178B8' };

const NET_COLORS = { sig: '#E0A23C', gnd: '#3B3B3B', sig2: '#4178B8' };

// three routing iterations: A ortho (recommended) · B curves · C tutorial ortho
const ROUTES = {
  A: {
    d13_r1: 'M145,156 V96 H340 V170 H385',
    r1_led: 'M475,170 H553 V176',
    led_gnd: 'M567,176 V442 H148 V348',
    sw_gnd: 'M135,350 V410 H396 V328',
    sw_d2: 'M464,328 V370 H510 V120 H262 V158',
  },
  B: {
    d13_r1: 'M145,156 C145,60 320,170 385,170',
    r1_led: 'M475,170 C520,170 553,150 553,176',
    led_gnd: 'M567,176 C567,330 620,440 380,442 C200,444 148,420 148,348',
    sw_gnd: 'M135,350 C135,420 300,420 396,328',
    sw_d2: 'M464,328 C540,400 560,140 262,158',
  },
  C: {
    d13_r1: 'M145,156 V120 H300 V170 H385',
    r1_led: 'M475,170 H553 V176',
    led_gnd: 'M567,176 V460 H148 V348',
    sw_gnd: 'M135,350 V440 H396 V328',
    sw_d2: 'M464,328 V356 H496 V104 H262 V158',
  },
};
const NETS = [
  { id: 'd13_r1', label: 'D13 → R1', sub: 'signal · amber', ck: 'sig' },
  { id: 'r1_led', label: 'R1 → LED1 anode', sub: 'signal · amber', ck: 'sig' },
  { id: 'led_gnd', label: 'LED1 cathode → GND', sub: 'ground · black', ck: 'gnd' },
  { id: 'sw_gnd', label: 'SW1 → GND', sub: 'ground · black', ck: 'gnd' },
  { id: 'sw_d2', label: 'SW1 → D2', sub: 'digital in · blue (internal pull-up)', ck: 'sig2' },
];
const ROUTE_META = {
  A: { name: 'A', sub: 'Shortest wires · no crossings', rec: true },
  B: { name: 'B', sub: 'Jumper-wire curves · breadboard feel', rec: false },
  C: { name: 'C', sub: 'Tutorial layout · matches print diagrams', rec: false },
};

Object.assign(window, {
  ACCENTS, UI_FONTS, makeTheme, PIcon, RobotBubbleIcon, Wordmark,
  PUno, PLed, PResistor, PButton, PBuzzer, BUZZ_ROUTE, BUZZ_COLOR, BUZZ_NET,
  RESISTOR_BANDS, LED_COLORS, NET_COLORS, ROUTES, NETS, ROUTE_META,
});
