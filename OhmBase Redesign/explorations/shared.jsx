// shared.jsx — theme tokens, icons, circuit part artwork, circuit scenes
// Used by all exploration sections. Exports to window at bottom.

const THEMES = {
  maker: {
    id: 'maker', name: 'A · Soft Maker',
    bg: '#FAF6EE', panel: '#FFFFFF', panelBorder: '#E9E1D2',
    canvas: '#FDFBF5', ink: '#3B3630', inkSoft: '#8A8174',
    accent: '#C25E3E', accentSoft: '#F6E3DA', accentInk: '#FFFFFF',
    radius: 14, btnRadius: 10,
    shadow: '0 2px 8px rgba(80,60,30,0.08)',
    headFont: "'Sora', sans-serif", bodyFont: "'Nunito Sans', sans-serif", monoFont: "'IBM Plex Mono', monospace",
    grid: 'dots',
  },
  notebook: {
    id: 'notebook', name: 'B · Engineering Notebook',
    bg: '#F6F1E3', panel: '#FBF7EC', panelBorder: '#D8CDB4',
    canvas: '#FBF7EC', ink: '#2B2A24', inkSoft: '#7C7563',
    accent: '#1D6A6A', accentSoft: '#DCEAE6', accentInk: '#FFFFFF',
    radius: 4, btnRadius: 4,
    shadow: 'none',
    headFont: "'Newsreader', serif", bodyFont: "'Hanken Grotesk', sans-serif", monoFont: "'IBM Plex Mono', monospace",
    grid: 'graph',
  },
  workbench: {
    id: 'workbench', name: 'C · Workbench Craft',
    bg: '#F1E8D8', panel: '#FBF5E9', panelBorder: '#CDBC9F',
    canvas: '#F7F0E0', ink: '#3E3424', inkSoft: '#8D7F66',
    accent: '#B06A24', accentSoft: '#F2E2C8', accentInk: '#FFFFFF',
    radius: 10, btnRadius: 8,
    shadow: '2px 3px 0 rgba(80,60,20,0.14)',
    headFont: "'Archivo', sans-serif", bodyFont: "'Hanken Grotesk', sans-serif", monoFont: "'IBM Plex Mono', monospace",
    grid: 'dots',
  },
  calm: {
    id: 'calm', name: 'D · Calm Professional',
    bg: '#F5F4F0', panel: '#FFFFFF', panelBorder: '#E3E1DA',
    canvas: '#FAF9F6', ink: '#33322E', inkSoft: '#85837B',
    accent: '#5E7D54', accentSoft: '#E6ECE1', accentInk: '#FFFFFF',
    radius: 8, btnRadius: 6,
    shadow: '0 1px 3px rgba(40,40,30,0.07)',
    headFont: "'Schibsted Grotesk', sans-serif", bodyFont: "'Hanken Grotesk', sans-serif", monoFont: "'IBM Plex Mono', monospace",
    grid: 'lines',
  },
};

/* ---------- tiny icon set (simple geometric line icons) ---------- */
function Ic({ d, size = 16, sw = 1.6, style, fill = 'none' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" style={style}>
      <path d={d} fill={fill} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"></path>
    </svg>
  );
}
const ICON_PATHS = {
  cursor: 'M5 3 L15 10 L10.5 11.5 L8.5 16.5 Z',
  hand: 'M6 11 V5.5 a1.2 1.2 0 0 1 2.4 0 V9 m0-4 a1.2 1.2 0 0 1 2.4 0 V9 m0-3 a1.2 1.2 0 0 1 2.4 0 V10 l1.6-1.4 a1.1 1.1 0 0 1 1.6 1.5 L13 15 a4 4 0 0 1-7-2.6 Z',
  wire: 'M3 15 C7 15 7 5 11 5 L17 5 M14.5 2.5 L17 5 L14.5 7.5',
  play: 'M6 4 L16 10 L6 16 Z',
  stop: 'M5 5 H15 V15 H5 Z',
  spark: 'M10 2 L11.8 8.2 L18 10 L11.8 11.8 L10 18 L8.2 11.8 L2 10 L8.2 8.2 Z',
  undo: 'M7 4 L3 8 L7 12 M3 8 H13 a4 4 0 0 1 0 8 H9',
  folder: 'M2.5 5 a1.5 1.5 0 0 1 1.5-1.5 H8 L10 6 H16 a1.5 1.5 0 0 1 1.5 1.5 V14.5 a1.5 1.5 0 0 1-1.5 1.5 H4 a1.5 1.5 0 0 1-1.5-1.5 Z',
  export: 'M10 13 V3 M6 7 L10 3 L14 7 M4 13 V16 H16 V13',
  search: 'M12.5 12.5 L17 17 M3 8.5 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0-11 0',
  help: 'M7.5 7.5 a2.5 2.5 0 1 1 3.4 2.3 c-.7.3-.9.8-.9 1.7 M10 15 v.01',
  plus: 'M10 4 V16 M4 10 H16',
  minus: 'M4 10 H16',
  zoomIn: 'M3 8.5 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0-11 0 M12.5 12.5 L17 17 M8.5 6.5 v4 M6.5 8.5 h4',
  chip: 'M6 6 H14 V14 H6 Z M8 6 V3 M12 6 V3 M8 17 V14 M12 17 V14 M6 8 H3 M6 12 H3 M17 8 H14 M17 12 H14',
  check: 'M4 10.5 L8.5 15 L16 5.5',
  x: 'M5 5 L15 15 M15 5 L5 15',
  chevR: 'M7 4 L13 10 L7 16',
  chevD: 'M4 7 L10 13 L16 7',
  grid: 'M3 7.5 H17 M3 12.5 H17 M7.5 3 V17 M12.5 3 V17',
  text: 'M4 5 H16 M10 5 V16',
  probe: 'M4 16 L10 10 M10 10 L14 6 a2.2 2.2 0 1 1 3 3 L13 13 Z',
  book: 'M10 4.5 C8 3 5 3 3 4 V15.5 c2-1 5-1 7 .5 c2-1.5 5-1.5 7-.5 V4 c-2-1-5-1-7 .5 Z M10 4.5 V16',
  gear: 'M10 6.5 a3.5 3.5 0 1 0 0 7 a3.5 3.5 0 1 0 0-7 M10 2 V4 M10 16 V18 M2 10 H4 M16 10 H18 M4.3 4.3 L5.7 5.7 M14.3 14.3 L15.7 15.7 M15.7 4.3 L14.3 5.7 M5.7 14.3 L4.3 15.7',
  send: 'M3 10 L17 4 L12 17 L9.5 11 Z',
  mic: 'M10 3 a2.5 2.5 0 0 1 2.5 2.5 V9 a2.5 2.5 0 0 1-5 0 V5.5 A2.5 2.5 0 0 1 10 3 Z M5.5 9 a4.5 4.5 0 0 0 9 0 M10 13.5 V17',
};
function Icon({ name, size, sw, style, fill }) { return <Ic d={ICON_PATHS[name]} size={size} sw={sw} style={style} fill={fill}></Ic>; }

/* ---------- circuit part artwork (board coordinates) ---------- */
function pinRow(x, y, n, pitch, c = '#1A1A1A') {
  const pins = [];
  for (let i = 0; i < n; i++) pins.push(<rect key={i} x={x + i * pitch} y={y} width={4.4} height={4.4} rx={1} fill="#C9A84C"></rect>);
  return <g>{pins}</g>;
}

function UnoArt({ x = 0, y = 0, s = 1, sim = false }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x="0" y="0" width="300" height="210" rx="10" fill="#0E7C86"></rect>
      <rect x="0" y="0" width="300" height="210" rx="10" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5"></rect>
      {/* usb + power */}
      <rect x="-8" y="28" width="44" height="34" rx="3" fill="#AEB6B8" stroke="#8A9295"></rect>
      <rect x="-8" y="148" width="38" height="30" rx="3" fill="#2C2C2C"></rect>
      {/* headers */}
      <rect x="52" y="6" width="196" height="16" rx="2" fill="#222"></rect>
      {pinRow(58, 12, 14, 13.4)}
      <rect x="52" y="188" width="110" height="16" rx="2" fill="#222"></rect>
      {pinRow(58, 194, 8, 13)}
      <rect x="172" y="188" width="82" height="16" rx="2" fill="#222"></rect>
      {pinRow(178, 194, 6, 13)}
      {/* mcu */}
      <rect x="100" y="120" width="130" height="32" rx="3" fill="#1E1E1E"></rect>
      <circle cx="110" cy="136" r="3" fill="#3A3A3A"></circle>
      {/* silk */}
      <text x="150" y="78" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="22" fill="#EAF4F2">UNO</text>
      <text x="150" y="96" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">DIGITAL</text>
      <text x="105" y="182" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">POWER</text>
      <text x="214" y="182" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#BFD8D4" letterSpacing="2">ANALOG</text>
      {/* on LED */}
      <rect x="252" y="60" width="10" height="6" rx="1.5" fill={sim ? '#8BE06B' : '#3E5E55'}></rect>
      {sim && <rect x="249" y="57" width="16" height="12" rx="4" fill="#8BE06B" opacity="0.35"></rect>}
      <text x="276" y="67" fontFamily="monospace" fontSize="8" fill="#BFD8D4">ON</text>
      {/* reset btn */}
      <circle cx="262" cy="32" r="8" fill="#C0392B" stroke="rgba(0,0,0,0.25)"></circle>
    </g>
  );
}

function LedArt({ x = 0, y = 0, s = 1, lit = false, color = '#D94F3D' }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {lit && <circle cx="0" cy="-14" r="34" fill={color} opacity="0.18"></circle>}
      {lit && <circle cx="0" cy="-14" r="20" fill={color} opacity="0.28"></circle>}
      <line x1="-7" y1="18" x2="-7" y2="44" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="7" y1="18" x2="7" y2="36" stroke="#9A9A93" strokeWidth="3"></line>
      <rect x="-15" y="12" width="30" height="8" rx="2" fill={lit ? color : '#B8453A'} opacity="0.9"></rect>
      <path d="M -13 12 V -14 A 13 13 0 0 1 13 -14 V 12 Z" fill={color} opacity={lit ? 1 : 0.82}></path>
      <path d="M -7 -2 V -13 A 7 8 0 0 1 5 -18" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.5" strokeLinecap="round"></path>
    </g>
  );
}

function ResistorArt({ x = 0, y = 0, s = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <line x1="-45" y1="0" x2="45" y2="0" stroke="#9A9A93" strokeWidth="3"></line>
      <rect x="-30" y="-11" width="60" height="22" rx="10" fill="#E8C9A0" stroke="#C7A87E"></rect>
      <rect x="-21" y="-11" width="6" height="22" fill="#8C4A2F"></rect>
      <rect x="-10" y="-11" width="6" height="22" fill="#1F1F1F"></rect>
      <rect x="1" y="-11" width="6" height="22" fill="#C0392B"></rect>
      <rect x="16" y="-11" width="6" height="22" fill="#C9A84C"></rect>
    </g>
  );
}

function ButtonArt({ x = 0, y = 0, s = 1, pressed = false }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <line x1="-28" y1="-14" x2="-34" y2="-14" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="-28" y1="14" x2="-34" y2="14" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="28" y1="-14" x2="34" y2="-14" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="28" y1="14" x2="34" y2="14" stroke="#9A9A93" strokeWidth="3"></line>
      <rect x="-28" y="-28" width="56" height="56" rx="6" fill="#3E4347"></rect>
      <rect x="-28" y="-28" width="56" height="56" rx="6" fill="none" stroke="rgba(0,0,0,0.3)"></rect>
      <circle cx="0" cy="0" r="16" fill={pressed ? '#1E2225' : '#23282C'}></circle>
      <circle cx="0" cy="0" r="16" fill="none" stroke="#15181B" strokeWidth="2"></circle>
      <circle cx="-5" cy="-5" r="4" fill="#4A5258" opacity="0.7"></circle>
    </g>
  );
}

function PotArt({ x = 0, y = 0, s = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <line x1="-14" y1="22" x2="-14" y2="38" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="0" y1="22" x2="0" y2="38" stroke="#9A9A93" strokeWidth="3"></line>
      <line x1="14" y1="22" x2="14" y2="38" stroke="#9A9A93" strokeWidth="3"></line>
      <rect x="-24" y="-24" width="48" height="48" rx="6" fill="#2D5BA8"></rect>
      <circle cx="0" cy="-2" r="15" fill="#E8E4DA" stroke="#B8B2A4" strokeWidth="2"></circle>
      <line x1="0" y1="-2" x2="9" y2="-12" stroke="#6B6557" strokeWidth="2.5" strokeLinecap="round"></line>
    </g>
  );
}

function BatteryArt({ x = 0, y = 0, s = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x="-26" y="-44" width="52" height="88" rx="6" fill="#2B2B2B"></rect>
      <rect x="-26" y="-44" width="52" height="30" rx="6" fill="#C8A23C"></rect>
      <circle cx="-11" cy="-36" r="5" fill="#DDD8CC" stroke="#9A9488"></circle>
      <circle cx="11" cy="-36" r="6.5" fill="#DDD8CC" stroke="#9A9488"></circle>
      <text x="0" y="18" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="16" fill="#EFEadf">9V</text>
    </g>
  );
}

/* ---------- schematic symbol versions (for representation explore) ---------- */
function SchResistor({ x, y }) {
  return (
    <g transform={`translate(${x},${y})`} stroke="#2B2A24" strokeWidth="2" fill="none">
      <path d="M-40 0 H-24 L-18 -9 L-6 9 L6 -9 L18 9 L24 0 H40"></path>
    </g>
  );
}
function SchLed({ x, y }) {
  return (
    <g transform={`translate(${x},${y})`} stroke="#2B2A24" strokeWidth="2" fill="none">
      <line x1="-26" y1="0" x2="-10" y2="0"></line>
      <path d="M-10 -11 V11 L10 0 Z" fill="#2B2A24"></path>
      <line x1="10" y1="-11" x2="10" y2="11"></line>
      <line x1="10" y1="0" x2="26" y2="0"></line>
      <path d="M2 -14 L9 -21 M9 -21 L4.5 -20 M9 -21 L8 -16.5" strokeWidth="1.6"></path>
      <path d="M9 -8 L16 -15 M16 -15 L11.5 -14 M16 -15 L15 -10.5" strokeWidth="1.6"></path>
    </g>
  );
}
function SchButton({ x, y }) {
  return (
    <g transform={`translate(${x},${y})`} stroke="#2B2A24" strokeWidth="2" fill="none">
      <line x1="-30" y1="0" x2="-12" y2="0"></line>
      <line x1="12" y1="0" x2="30" y2="0"></line>
      <circle cx="-12" cy="0" r="2.5" fill="#2B2A24"></circle>
      <circle cx="12" cy="0" r="2.5" fill="#2B2A24"></circle>
      <line x1="-14" y1="-8" x2="14" y2="-8"></line>
      <line x1="0" y1="-8" x2="0" y2="-15"></line>
    </g>
  );
}
function SchGround({ x, y }) {
  return (
    <g transform={`translate(${x},${y})`} stroke="#2B2A24" strokeWidth="2" fill="none">
      <line x1="0" y1="0" x2="0" y2="8"></line>
      <line x1="-12" y1="8" x2="12" y2="8"></line>
      <line x1="-7" y1="13" x2="7" y2="13"></line>
      <line x1="-2.5" y1="18" x2="2.5" y2="18"></line>
    </g>
  );
}

/* ---------- canvas grid backgrounds ---------- */
function gridBg(theme) {
  if (theme.grid === 'graph') {
    return {
      backgroundImage:
        'linear-gradient(rgba(120,140,160,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(120,140,160,0.16) 1px, transparent 1px), linear-gradient(rgba(120,140,160,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(120,140,160,0.07) 1px, transparent 1px)',
      backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
      backgroundColor: theme.canvas,
    };
  }
  if (theme.grid === 'lines') {
    return {
      backgroundImage: 'linear-gradient(rgba(100,100,90,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(100,100,90,0.07) 1px, transparent 1px)',
      backgroundSize: '24px 24px',
      backgroundColor: theme.canvas,
    };
  }
  return {
    backgroundImage: 'radial-gradient(rgba(110,95,70,0.18) 1.2px, transparent 1.2px)',
    backgroundSize: '22px 22px',
    backgroundColor: theme.canvas,
  };
}

/* ---------- the demo circuit scene ----------
   wires: 'routed' | 'ratsnest' | 'ghost' | 'none' | 'mixed'
   wireStyle: 'ortho' | 'curve'  */
const WIRE_COLORS = { sig: '#E0A23C', gnd: '#3B3B3B', pwr: '#C0392B', sig2: '#4178B8' };

function wirePaths(style) {
  if (style === 'curve') {
    return {
      sig1: 'M145,156 C145,60 320,170 385,170',
      sig1b: 'M475,170 C520,170 553,150 553,176',
      gnd: 'M567,176 C567,330 620,440 380,442 C200,444 148,420 148,348',
      pwr: 'M135,350 C135,430 300,410 466,410 C480,410 478,330 462,290',
      sig2: 'M398,288 C330,288 300,200 262,166',
    };
  }
  return {
    sig1: 'M145,156 V96 H340 V170 H385',
    sig1b: 'M475,170 H553 V176',
    gnd: 'M567,176 V442 H148 V348',
    pwr: 'M135,350 V410 H478 V288 H466',
    sig2: 'M398,288 H368 V132 H262 V158',
  };
}
const RATS_LINES = [
  ['145,156', '385,170', 'sig'], ['475,170', '553,176', 'sig'],
  ['567,176', '148,348', 'gnd'], ['135,350', '466,288', 'pwr'], ['398,288', '262,158', 'sig2'],
];

function CircuitScene({ width = 760, wires = 'routed', wireStyle = 'ortho', sim = false, showPinFlags = false, dim = false, children }) {
  const p = wirePaths(wireStyle);
  const wireEls = [];
  if (wires === 'routed' || wires === 'ghost' || wires === 'mixed') {
    const ghost = wires === 'ghost';
    const entries = [
      ['sig1', 'sig'], ['sig1b', 'sig'], ['gnd', 'gnd'], ['pwr', 'pwr'], ['sig2', 'sig2'],
    ];
    entries.forEach(([key, ck], i) => {
      const isGhostWire = ghost || (wires === 'mixed' && (key === 'pwr' || key === 'sig2'));
      wireEls.push(
        <path key={key} d={p[key]} fill="none" stroke={WIRE_COLORS[ck]} strokeWidth={isGhostWire ? 3.5 : 5}
          strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={isGhostWire ? '7 7' : 'none'} opacity={isGhostWire ? 0.55 : 1}></path>
      );
      if (!isGhostWire) wireEls.push(
        <path key={key + '_hl'} d={p[key]} fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.35"
          strokeLinecap="round" strokeLinejoin="round"></path>
      );
    });
  }
  if (wires === 'ratsnest') {
    RATS_LINES.forEach(([a, b, ck], i) => {
      const [x1, y1] = a.split(','); const [x2, y2] = b.split(',');
      wireEls.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={WIRE_COLORS[ck]} strokeWidth="2" strokeDasharray="4 5" opacity="0.7"></line>);
      wireEls.push(<circle key={i + 'a'} cx={x1} cy={y1} r="4" fill="none" stroke={WIRE_COLORS[ck]} strokeWidth="1.5" opacity="0.8"></circle>);
      wireEls.push(<circle key={i + 'b'} cx={x2} cy={y2} r="4" fill="none" stroke={WIRE_COLORS[ck]} strokeWidth="1.5" opacity="0.8"></circle>);
    });
  }
  return (
    <svg viewBox="0 0 760 520" width={width} style={{ display: 'block', opacity: dim ? 0.45 : 1 }}>
      <UnoArt x={40} y={150} sim={sim}></UnoArt>
      <ResistorArt x={430} y={170}></ResistorArt>
      <LedArt x={560} y={140} lit={sim}></LedArt>
      <ButtonArt x={430} y={300}></ButtonArt>
      {wireEls}
      {showPinFlags && (
        <g fontFamily="'IBM Plex Mono', monospace" fontSize="11" fontWeight="600">
          <rect x="112" y="118" width="66" height="20" rx="10" fill="#3E8E5A"></rect>
          <text x="145" y="132" textAnchor="middle" fill="#fff">D13 HIGH</text>
          <rect x="232" y="190" width="60" height="20" rx="10" fill="#8A8174"></rect>
          <text x="262" y="204" textAnchor="middle" fill="#fff">D2 LOW</text>
        </g>
      )}
      {children}
    </svg>
  );
}

/* ---------- shared mini-UI atoms ---------- */
function Swatch({ c, w = 38, h = 38, r = 8, border }) {
  return <div style={{ width: w, height: h, borderRadius: r, background: c, border: border || '1px solid rgba(0,0,0,0.08)' }}></div>;
}

Object.assign(window, {
  THEMES, Icon, gridBg, CircuitScene, WIRE_COLORS,
  UnoArt, LedArt, ResistorArt, ButtonArt, PotArt, BatteryArt,
  SchResistor, SchLed, SchButton, SchGround, Swatch,
});
