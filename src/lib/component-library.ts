import type { BodyRect, ComponentSpec, PinDef } from './types';

type ComponentLibrary = {
  boards: Record<string, ComponentSpec>;
  input: Record<string, ComponentSpec>;
  output: Record<string, ComponentSpec>;
  power: Record<string, ComponentSpec>;
  passive: Record<string, ComponentSpec>;
};

function derivePinPositions(pinDefs: Record<string, PinDef>) {
  const positions: Record<string, { x: number; y: number }> = {};
  for (const [id, pin] of Object.entries(pinDefs)) {
    positions[id] = { x: pin.x, y: pin.y };
  }
  return positions;
}

/** Build a spec whose pinPositions are always derived from pinDefs. */
function defineSpec(def: Omit<ComponentSpec, 'pinPositions'>): ComponentSpec {
  return {
    ...def,
    pinPositions: derivePinPositions(def.pinDefs),
  };
}

function sanitizeId(id: string): string {
  return String(id || 'c').replace(/[^a-zA-Z0-9_-]/g, '');
}

/** Lighten (positive) or darken (negative) a hex colour by a percentage. */
function shade(hex: string, percent: number): string {
  const raw = (hex || '#888888').replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  const target = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  r = Math.round((target - r) * p + r);
  g = Math.round((target - g) * p + g);
  b = Math.round((target - b) * p + b);
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Small silver contact marker at the exact pin coordinate (keeps data-pin). */
function pinCircle(pin: PinDef, radius = 1.7) {
  return `<circle cx="${pin.x}" cy="${pin.y}" r="${radius}" fill="#CBD2D9" stroke="#7C858E" stroke-width="0.6" data-pin="${pin.id}" class="pin"/>`;
}

function pinCircles(pinDefs: Record<string, PinDef>, radius = 1.7) {
  return Object.values(pinDefs).map((pin) => pinCircle(pin, radius)).join('');
}

/** Counter-rotate a label so text stays upright when the component is rotated. */
function uprightLabel(
  x: number,
  y: number,
  rotation: number,
  content: string,
  opts: { size?: number; fill?: string; weight?: string; anchor?: 'start' | 'middle' | 'end' } = {}
) {
  const size = opts.size ?? 8;
  const fill = opts.fill ?? '#334155';
  const weight = opts.weight ?? '600';
  const anchor = opts.anchor ?? 'middle';
  return (
    `<g transform="rotate(${-(rotation || 0)})">` +
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" font-weight="${weight}" ` +
    `font-family="Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" ` +
    `stroke="#ffffff" stroke-width="2.4" paint-order="stroke" stroke-linejoin="round">${content}</text>` +
    `</g>`
  );
}

const BAND_COLORS = [
  '#1A1A1A', // 0 black
  '#7A4A21', // 1 brown
  '#D62828', // 2 red
  '#F08C1A', // 3 orange
  '#E6C34A', // 4 yellow
  '#2F9E44', // 5 green
  '#2563EB', // 6 blue
  '#7048E8', // 7 violet
  '#6B7280', // 8 grey
  '#F5F5F5', // 9 white
];

/** Derive 4-band resistor colours from the component value (e.g. 220Ω, 10kΩ). */
function resistorBandColors(value?: string): string[] {
  const fallback = ['#D62828', '#D62828', '#7A4A21', '#E6C34A'];
  if (!value) return fallback;
  const match = /([\d.]+)\s*(k|m|M)?/i.exec(value);
  if (!match) return fallback;
  let ohms = parseFloat(match[1]);
  const unit = (match[2] || '').toLowerCase();
  if (unit === 'k') ohms *= 1000;
  if (unit === 'm') ohms *= 1_000_000;
  if (!Number.isFinite(ohms) || ohms <= 0) return fallback;
  let exp = Math.floor(Math.log10(ohms)) - 1;
  let sig = Math.round(ohmsSafe(ohms, exp));
  if (sig >= 100) {
    sig = Math.round(sig / 10);
    exp += 1;
  }
  const d1 = Math.floor(sig / 10) % 10;
  const d2 = sig % 10;
  const mult = Math.max(0, Math.min(9, exp));
  return [BAND_COLORS[d1], BAND_COLORS[d2], BAND_COLORS[mult], '#E6C34A'];
}
function ohmsSafe(ohms: number, exp: number): number {
  return ohms / Math.pow(10, exp);
}

// --- Arduino Uno pin layout (30px pitch) ------------------------------------
const UNO_BODY: BodyRect = { minX: -90, minY: -230, maxX: 90, maxY: 230 };
const UNO_PINS: Record<string, PinDef> = {};

UNO_PINS.GND = {
  id: 'GND',
  x: 100,
  y: -210,
  side: 'right',
  type: 'ground',
  aliases: ['ground', 'g', '0v'],
};
for (let i = 13; i >= 0; i--) {
  const id = `D${i}`;
  UNO_PINS[id] = {
    id,
    x: 100,
    y: -180 + (13 - i) * 30,
    side: 'right',
    type: 'digital',
    aliases: [String(i)],
  };
}
const UNO_LEFT_PINS: Array<[string, number, PinDef['type'], string[]]> = [
  ['3.3V', -150, 'power', ['3v3', '+3v3', '+3.3v', '3.3v']],
  ['VIN', -120, 'power', ['+vin', 'vin']],
  ['GND_1', -90, 'ground', ['gnd1', 'gnd_1', 'ground1', 'ground_1']],
  ['GND_2', -60, 'ground', ['gnd2', 'gnd_2', 'ground2', 'ground_2']],
  ['5V', -30, 'power', ['+5v', 'vcc', 'v+', '5v']],
];
for (const [id, y, type, aliases] of UNO_LEFT_PINS) {
  UNO_PINS[id] = { id, x: -100, y, side: 'left', type, aliases };
}
for (let i = 0; i < 6; i++) {
  const id = `A${i}`;
  UNO_PINS[id] = {
    id,
    x: -100,
    y: 30 + i * 30,
    side: 'left',
    type: 'analog',
    aliases: [`a${i}`],
  };
}

function renderUnoPins(pinDefs: Record<string, PinDef>) {
  let markup = '';
  for (const pin of Object.values(pinDefs)) {
    const isRight = pin.side === 'right';
    // Real boards label both ground headers simply "GND".
    const label = pin.id === 'GND_1' || pin.id === 'GND_2' ? 'GND' : pin.id;
    if (isRight) {
      markup +=
        `<circle cx="${pin.x}" cy="${pin.y}" r="2.3" fill="#0A0B0C" stroke="#4A5057" stroke-width="0.8" data-pin="${pin.id}" class="pin"/>` +
        `<text x="81" y="${pin.y + 2.6}" text-anchor="end" font-size="7" font-weight="600" fill="#F4FAFF" font-family="ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace">${label}</text>`;
    } else {
      markup +=
        `<circle cx="${pin.x}" cy="${pin.y}" r="2.3" fill="#0A0B0C" stroke="#4A5057" stroke-width="0.8" data-pin="${pin.id}" class="pin"/>` +
        `<text x="-81" y="${pin.y + 2.6}" text-anchor="start" font-size="7" font-weight="600" fill="#F4FAFF" font-family="ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace">${label}</text>`;
    }
  }
  return markup;
}

// --- Push button: horizontal, pins left/right on a 10px grid ---------------
const BUTTON_PINS: Record<string, PinDef> = {
  '1': { id: '1', x: -40, y: 0, side: 'left', type: 'passive', aliases: ['pin1', 'p1', 'left', 'l', 'a'] },
  '2': { id: '2', x: 40, y: 0, side: 'right', type: 'passive', aliases: ['pin2', 'p2', 'right', 'r', 'b'] },
};

// --- Potentiometer: three pins on a 20px grid at the bottom -----------------
const POT_PINS: Record<string, PinDef> = {
  VCC: { id: 'VCC', x: 20, y: 30, side: 'bottom', type: 'power', aliases: ['v+', '+5v', '5v', 'vcc'] },
  WIPER: { id: 'WIPER', x: 0, y: 30, side: 'bottom', type: 'signal', aliases: ['out', 'sig', 'signal', 's', 'w'] },
  GND: { id: 'GND', x: -20, y: 30, side: 'bottom', type: 'ground', aliases: ['ground', '-', 'g', 'gnd'] },
};

// --- LED: horizontal, anode left / cathode right ----------------------------
// Upright 5mm LED bulb: flat rim at the bottom, two downward leads.
// Anode (+, longer lead) on the left for left->right signal flow; cathode
// (−, shorter lead) on the right with the flat rim notch.
const LED_PINS: Record<string, PinDef> = {
  anode: {
    id: 'anode',
    x: -10,
    y: 42,
    side: 'bottom',
    type: 'signal',
    aliases: ['a', 'pos', '+', 'positive', 'anode'],
  },
  cathode: {
    id: 'cathode',
    x: 10,
    y: 34,
    side: 'bottom',
    type: 'signal',
    aliases: ['k', 'neg', '-', 'negative', 'cathode', 'gnd', 'ground'],
  },
};

// --- 9V battery: both snap posts on TOP, like a real 9V battery ------------
// Positive sits on the right so the series chain flows left -> right; the
// negative post on the left lets the return wire wrap around the battery.
const BATTERY_PINS: Record<string, PinDef> = {
  positive: { id: 'positive', x: 20, y: -70, side: 'top', type: 'power', aliases: ['pos', '+', 'plus'] },
  negative: { id: 'negative', x: -20, y: -70, side: 'top', type: 'ground', aliases: ['neg', '-', 'minus'] },
};

const RESISTOR_PINS: Record<string, PinDef> = {
  pin1: { id: 'pin1', x: -40, y: 0, side: 'left', type: 'passive', aliases: ['p1', '1', 'left', 'l'] },
  pin2: { id: 'pin2', x: 40, y: 0, side: 'right', type: 'passive', aliases: ['p2', '2', 'right', 'r'] },
};

export const componentLibrary: ComponentLibrary = {
  boards: {
    arduino_uno: defineSpec({
      name: 'Arduino Uno',
      width: 220,
      height: 480,
      body: UNO_BODY,
      pins: {
        digital: Array.from({ length: 14 }, (_, i) => `D${i}`),
        analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
        power: ['5V', '3.3V', 'GND', 'GND_1', 'GND_2', 'VIN'],
      },
      pinDefs: UNO_PINS,
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#4B8BBE" stroke="#2C5F7C"/><rect x="6" y="8" width="12" height="3" fill="#2C5F7C"/></svg>`,
      svg: (props: any = {}) => {
        const { x = 0, y = 0, id = 'arduino_uno' } = props;
        const uid = sanitizeId(id);
        // decorative DIP legs (14 per side)
        let legs = '';
        for (let i = 0; i < 14; i++) {
          const ly = -68 + i * 9.2;
          legs += `<rect x="-29" y="${ly - 1.2}" width="5" height="2.4" fill="#C9CED3"/>`;
          legs += `<rect x="24" y="${ly - 1.2}" width="5" height="2.4" fill="#C9CED3"/>`;
        }
        let icsp = '';
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 3; c++) {
            icsp += `<circle cx="${31 + c * 6}" cy="${-56 + r * 6}" r="1.4" fill="#C9CED3"/>`;
          }
        }
        return (
          `<g transform="translate(${x},${y})" id="${id}">` +
          `<defs>` +
          `<linearGradient id="pcb-${uid}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#2C93D4"/><stop offset="55%" stop-color="#1870A8"/><stop offset="100%" stop-color="#166799"/>` +
          `</linearGradient>` +
          `<linearGradient id="usb-${uid}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#EEF1F4"/><stop offset="100%" stop-color="#AEB6BD"/>` +
          `</linearGradient>` +
          `</defs>` +
          // PCB body
          `<rect x="-90" y="-230" width="180" height="460" rx="10" fill="url(#pcb-${uid})" stroke="#0D4F78" stroke-width="2"/>` +
          `<rect x="-84" y="-224" width="168" height="448" rx="7" fill="none" stroke="#EAF4FA" stroke-width="1" opacity="0.45"/>` +
          // Header strips
          `<rect x="85" y="-217" width="16" height="14" rx="2" fill="#16181B" stroke="#2D3136"/>` +
          `<rect x="85" y="-188" width="16" height="170" rx="2" fill="#16181B" stroke="#2D3136"/>` +
          `<rect x="85" y="-8" width="16" height="226" rx="2" fill="#16181B" stroke="#2D3136"/>` +
          `<rect x="-101" y="-158" width="16" height="136" rx="2" fill="#16181B" stroke="#2D3136"/>` +
          `<rect x="-101" y="22" width="16" height="166" rx="2" fill="#16181B" stroke="#2D3136"/>` +
          // USB-B metal shell
          `<rect x="-86" y="-226" width="38" height="44" rx="3" fill="url(#usb-${uid})" stroke="#8D949B"/>` +
          `<rect x="-78" y="-219" width="22" height="10" rx="2" fill="#2E3338"/>` +
          `<circle cx="-52" cy="-220" r="1.2" fill="#889098"/><circle cx="-52" cy="-188" r="1.2" fill="#889098"/>` +
          // Reset button
          `<rect x="26" y="-222" width="18" height="18" rx="3" fill="#D9DDE0" stroke="#98A0A8"/>` +
          `<rect x="31" y="-217" width="8" height="8" rx="1.5" fill="#F4F5F7"/>` +
          // Wordmark + infinity mark
          `<path d="M -19,-146 C -13,-153 -6,-153 -1,-146 C 4,-139 11,-139 17,-146 M -19,-146 C -13,-139 -6,-139 -1,-146 C 4,-153 11,-153 17,-146" fill="none" stroke="#F4FAFF" stroke-width="1.8" stroke-linecap="round"/>` +
          `<text x="0" y="-126" text-anchor="middle" font-size="15" font-weight="700" letter-spacing="1.2" fill="#F4FAFF">ARDUINO</text>` +
          `<text x="0" y="-111" text-anchor="middle" font-size="10" letter-spacing="3" fill="#F4FAFF">UNO</text>` +
          // ATmega328P DIP
          `<rect x="-24" y="-80" width="40" height="130" rx="4" fill="#1B1D20" stroke="#090A0B" stroke-width="1.2"/>` +
          `<path d="M -8,-80 A 8 8 0 0 0 8,-80" fill="#2A7F7E" stroke="#090A0B" stroke-width="1"/>` +
          legs +
          `<circle cx="-16" cy="-68" r="1.4" fill="#DDE2E7"/>` +
          `<text x="2" y="-15" text-anchor="middle" font-size="5.5" fill="#B8BFC6" transform="rotate(-90 2 -15)">ATMEGA328P-PU</text>` +
          // Crystal
          `<rect x="26" y="74" width="24" height="10" rx="5" fill="#D3D8DD" stroke="#8A9299"/>` +
          `<text x="38" y="81" text-anchor="middle" font-size="4.5" fill="#5B636B">16.000</text>` +
          // Capacitors
          `<circle cx="36" cy="100" r="5" fill="#2E3338"/><ellipse cx="36" cy="98" rx="4" ry="1.6" fill="#D7DCE0"/>` +
          `<circle cx="36" cy="116" r="4" fill="#2E3338"/><ellipse cx="36" cy="114.5" rx="3" ry="1.3" fill="#D7DCE0"/>` +
          // DC barrel jack
          `<rect x="-86" y="150" width="30" height="44" rx="5" fill="#1A1C1F" stroke="#0A0B0C"/>` +
          `<circle cx="-71" cy="172" r="9" fill="none" stroke="#7C848B" stroke-width="2"/>` +
          `<circle cx="-71" cy="172" r="5" fill="#0A0B0C"/>` +
          // ICSP header
          `<rect x="26" y="-62" width="22" height="16" rx="2" fill="#16181B"/>` +
          icsp +
          // Status LEDs
          `<rect x="46" y="-200" width="4" height="3" fill="#F4C542"/><text x="52" y="-197" font-size="4" fill="#F4FAFF">TX</text>` +
          `<rect x="46" y="-192" width="4" height="3" fill="#F4C542"/><text x="52" y="-189" font-size="4" fill="#F4FAFF">RX</text>` +
          `<rect x="46" y="-184" width="4" height="3" fill="#E2574C"/><text x="52" y="-181" font-size="4" fill="#F4FAFF">L</text>` +
          `<circle cx="48" cy="-172" r="5" fill="#5BC46B" opacity="0.18"/>` +
          `<rect x="46" y="-174" width="4" height="3" fill="#5BC46B"/><text x="52" y="-171" font-size="4" fill="#F4FAFF">ON</text>` +
          // Mounting holes
          `<circle cx="78" cy="-216" r="3" fill="#0A2F45" stroke="#1E7BB8" stroke-width="1"/>` +
          `<circle cx="78" cy="216" r="3" fill="#0A2F45" stroke="#1E7BB8" stroke-width="1"/>` +
          `<circle cx="-78" cy="216" r="3" fill="#0A2F45" stroke="#1E7BB8" stroke-width="1"/>` +
          // Decorative traces
          `<path d="M -60,-60 L -24,-60 M -60,-20 L -24,-20 M -60,20 L -24,20 M 16,30 L 60,30 M 16,60 L 60,60" stroke="#3AA0DC" stroke-width="0.9" opacity="0.5" fill="none"/>` +
          // Pins (sockets + silkscreen labels)
          renderUnoPins(UNO_PINS) +
          `</g>`
        );
      },
    }),
  },
  input: {
    button: defineSpec({
      name: 'Push Button',
      width: 90,
      height: 60,
      body: { minX: -25, minY: -25, maxX: 25, maxY: 25 },
      pins: { main: ['1', '2'] },
      pinDefs: BUTTON_PINS,
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#606060"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any = {}) => {
        const rot = props.rotation || 0;
        const uid = sanitizeId(props.id || 'btn');
        return `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="button">
          <defs>
            <linearGradient id="btnBase-${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3B4047"/><stop offset="100%" stop-color="#202328"/>
            </linearGradient>
            <radialGradient id="btnPlunger-${uid}" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stop-color="#F0675E"/><stop offset="55%" stop-color="#C92A20"/><stop offset="100%" stop-color="#8E1710"/>
            </radialGradient>
          </defs>
          <rect x="-25" y="-25" width="50" height="50" rx="7" fill="url(#btnBase-${uid})" stroke="#101214" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="14" fill="#C7CDD3" stroke="#7B838B"/>
          <circle cx="0" cy="0" r="11" fill="url(#btnPlunger-${uid})" stroke="#6A110C"/>
          <ellipse cx="-3.5" cy="-3.5" rx="4" ry="2.2" fill="#FFFFFF" opacity="0.45"/>
          <line x1="-25" y1="0" x2="-40" y2="0" stroke="#B7BDC3" stroke-width="3" stroke-linecap="round"/>
          <line x1="25" y1="0" x2="40" y2="0" stroke="#B7BDC3" stroke-width="3" stroke-linecap="round"/>
          <line x1="-25" y1="10" x2="-32" y2="10" stroke="#9AA1A8" stroke-width="2"/>
          <line x1="-25" y1="-10" x2="-32" y2="-10" stroke="#9AA1A8" stroke-width="2"/>
          <line x1="25" y1="10" x2="32" y2="10" stroke="#9AA1A8" stroke-width="2"/>
          <line x1="25" y1="-10" x2="32" y2="-10" stroke="#9AA1A8" stroke-width="2"/>
          ${pinCircles(BUTTON_PINS)}
          ${uprightLabel(0, -32, rot, props.id || 'BUTTON', { size: 8 })}
        </g>
      `;
      },
    }),
    potentiometer: defineSpec({
      name: 'Potentiometer',
      width: 60,
      height: 70,
      body: { minX: -22, minY: -22, maxX: 22, maxY: 22 },
      pins: { main: ['VCC', 'WIPER', 'GND'] },
      pinDefs: POT_PINS,
      values: ['10kΩ', '100kΩ'],
      defaultValue: '10kΩ',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="#606060" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#606060"/></svg>`,
      svg: (props: any = {}) => {
        const rot = props.rotation || 0;
        const uid = sanitizeId(props.id || 'pot');
        let ticks = '';
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          ticks += `<line x1="${(18 * Math.cos(a)).toFixed(2)}" y1="${(18 * Math.sin(a)).toFixed(2)}" x2="${(21 * Math.cos(a)).toFixed(2)}" y2="${(21 * Math.sin(a)).toFixed(2)}" stroke="#5B636B" stroke-width="0.9" opacity="0.55"/>`;
        }
        return `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})">
          <defs>
            <linearGradient id="potBody-${uid}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3A4048"/><stop offset="100%" stop-color="#1F2328"/>
            </linearGradient>
            <radialGradient id="potKnob-${uid}" cx="38%" cy="32%" r="75%">
              <stop offset="0%" stop-color="#F8FAFC"/><stop offset="65%" stop-color="#D3D9DF"/><stop offset="100%" stop-color="#AEB6BE"/>
            </radialGradient>
          </defs>
          <circle cx="0" cy="0" r="22" fill="url(#potBody-${uid})" stroke="#111417" stroke-width="1.2"/>
          ${ticks}
          <circle cx="0" cy="0" r="15" fill="url(#potKnob-${uid})" stroke="#7C848C"/>
          <line x1="0" y1="-2" x2="0" y2="-12" stroke="#D62828" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="2.8" fill="#8C949C"/>
          <line x1="-20" y1="20" x2="-20" y2="30" stroke="#B7BDC3" stroke-width="3" stroke-linecap="round"/>
          <line x1="0" y1="20" x2="0" y2="30" stroke="#B7BDC3" stroke-width="3" stroke-linecap="round"/>
          <line x1="20" y1="20" x2="20" y2="30" stroke="#B7BDC3" stroke-width="3" stroke-linecap="round"/>
          ${pinCircles(POT_PINS)}
          ${uprightLabel(0, -30, rot, props.value ? `${props.id || 'POT'} · ${props.value}` : (props.id || 'POT'), { size: 8 })}
        </g>
      `;
      },
    }),
  },
  output: {
    led: defineSpec({
      name: 'LED',
      width: 60,
      height: 80,
      body: { minX: -12, minY: -24, maxX: 12, maxY: 14 },
      pins: { main: ['anode', 'cathode'] },
      pinDefs: LED_PINS,
      colors: ['#DC3545', '#FFC107', '#28A745', '#0066CC', '#FFFFFF', '#FD7E14', '#6F42C1', '#17A2B8'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any = {}) => {
        const color = props.color || '#DC3545';
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'led';
        const uid = sanitizeId(id);
        const rot = props.rotation || 0;
        return (
          `<g transform="translate(${x},${y})" id="${id}">` +
          `<defs>` +
          `<linearGradient id="ledBody-${uid}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="${shade(color, 35)}"/><stop offset="55%" stop-color="${color}"/><stop offset="100%" stop-color="${shade(color, -30)}"/>` +
          `</linearGradient>` +
          `</defs>` +
          // two downward leads: longer anode on the left, shorter cathode on the right
          `<line x1="-10" y1="13" x2="-10" y2="42" stroke="#AEB5BC" stroke-width="3" stroke-linecap="round"/>` +
          `<line x1="10" y1="13" x2="10" y2="34" stroke="#AEB5BC" stroke-width="2.8" stroke-linecap="round"/>` +
          // upright 5mm LED bulb (dome top, straight sides) with flat rim base
          `<path d="M -11,9 L -11,-10 A 11 11 0 0 1 11,-10 L 11,9 Z" fill="url(#ledBody-${uid})" stroke="${shade(color, -45)}" stroke-width="1.2"/>` +
          // internal anvil/post silhouette (like a real through-hole LED)
          `<rect x="-2.5" y="-8" width="4" height="16" rx="1" fill="${shade(color, -55)}" opacity="0.45"/>` +
          `<ellipse cx="-1" cy="7" rx="5.5" ry="1.8" fill="${shade(color, -55)}" opacity="0.35"/>` +
          `<ellipse cx="-5" cy="-13" rx="3.8" ry="2.6" fill="#FFFFFF" opacity="0.5" transform="rotate(-25 -5 -13)"/>` +
          // silver flat rim / flange with cathode flat-spot notch on the right
          `<rect x="-12.5" y="8.5" width="25" height="5.5" rx="2.5" fill="#C7CDD3" stroke="#6E757C" stroke-width="0.9"/>` +
          `<rect x="8" y="8.5" width="4.5" height="5.5" rx="1" fill="#8A9299"/>` +
          pinCircles(LED_PINS) +
          uprightLabel(0, -30, rot, id, { size: 7 }) +
          `</g>`
        );
      },
    }),
  },
  power: {
    battery_9v: defineSpec({
      name: '9V Battery',
      width: 80,
      height: 160,
      body: { minX: -30, minY: -50, maxX: 30, maxY: 50 },
      pins: { main: ['positive', 'negative'] },
      pinDefs: BATTERY_PINS,
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="12" height="10" fill="#4A5568" rx="2"/><line x1="9" y1="8" x2="9" y2="6" stroke="#808080" stroke-width="1.5" stroke-linecap="round"/><line x1="15" y1="8" x2="15" y2="6" stroke="#808080" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="6" r="1" fill="#FFD700"/><circle cx="15" cy="6" r="1" fill="#FFD700"/><text x="12" y="18" text-anchor="middle" font-size="6" fill="#FFF">9V</text></svg>`,
      svg: (props: any = {}) => {
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'battery_9v';
        const uid = sanitizeId(id);
        const rot = props.rotation || 0;
        return (
          `<g transform="translate(${x},${y})" id="${id}">` +
          `<defs>` +
          `<linearGradient id="batBody-${uid}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#2A3340"/><stop offset="100%" stop-color="#151A21"/>` +
          `</linearGradient>` +
          `<linearGradient id="copper-${uid}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#F26B5E"/><stop offset="100%" stop-color="#C92A20"/>` +
          `</linearGradient>` +
          `</defs>` +
          // body + sheen + label band
          `<rect x="-30" y="-48" width="60" height="98" rx="8" fill="url(#batBody-${uid})" stroke="#0B0E12" stroke-width="1.4"/>` +
          `<rect x="-25" y="-44" width="8" height="90" fill="#FFFFFF" opacity="0.06"/>` +
          `<rect x="-30" y="-28" width="60" height="32" fill="#0F1319"/>` +
          `<line x1="-30" y1="-28" x2="30" y2="-28" stroke="#E8B84A" stroke-width="1.2" opacity="0.8"/>` +
          `<line x1="-30" y1="4" x2="30" y2="4" stroke="#E8B84A" stroke-width="1.2" opacity="0.8"/>` +
          `<text x="0" y="0" text-anchor="middle" font-size="17" fill="#E8B84A" font-weight="700">9V</text>` +
          `<text x="0" y="-17" text-anchor="middle" font-size="4.5" fill="#C9D1DA" letter-spacing="1.2">ALKALINE</text>` +
          `<text x="0" y="28" text-anchor="middle" font-size="9" fill="#C9D1DA" letter-spacing="0.8">BATTERY</text>` +
          // both snap terminals on top (copper + on the right, silver − on the left)
          `<rect x="-27" y="-52" width="54" height="6" rx="2" fill="#C4CBD2" stroke="#7E868D"/>` +
          `<line x1="20" y1="-52" x2="20" y2="-62" stroke="#C4CBD2" stroke-width="3"/>` +
          `<line x1="-20" y1="-52" x2="-20" y2="-62" stroke="#C4CBD2" stroke-width="3"/>` +
          `<rect x="12" y="-70" width="16" height="9" rx="2" fill="url(#copper-${uid})" stroke="#7A1A12"/>` +
          `<rect x="-28" y="-70" width="16" height="9" rx="2" fill="#4B5563" stroke="#1F2937"/>` +
          pinCircles(BATTERY_PINS) +
          `<text x="30" y="-56" text-anchor="start" font-size="12" fill="#E03131" font-weight="bold">+</text>` +
          `<text x="-30" y="-56" text-anchor="end" font-size="12" fill="#111" font-weight="bold">−</text>` +
          uprightLabel(-38, 0, rot, `${id} · 9V`, { size: 8, anchor: 'end' }) +
          `</g>`
        );
      },
    }),
  },
  passive: {
    resistor: defineSpec({
      name: 'Resistor',
      width: 90,
      height: 30,
      body: { minX: -20, minY: -8, maxX: 20, maxY: 8 },
      pins: { main: ['pin1', 'pin2'] },
      pinDefs: RESISTOR_PINS,
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M 4,12 L 6,12 L 7,16 L 9,8 L 11,16 L 13,8 L 15,16 L 17,12 L 20,12" fill="none" stroke="#8B4513" stroke-width="2"/></svg>`,
      svg: (props: any = {}) => {
        const ohms = props.value || '220Ω';
        const id = props.id || 'resistor';
        const x = props.x || 0;
        const y = props.y || 0;
        const rot = props.rotation || 0;
        const uid = sanitizeId(id);
        const bands = resistorBandColors(ohms);
        const bandX = [-14, -7, 0, 12];
        const bandMarkup = bands
          .map(
            (c, i) =>
              `<rect x="${bandX[i]}" y="-6.5" width="3.4" height="13" rx="0.6" fill="${c}" stroke="rgba(0,0,0,0.15)" stroke-width="0.3"/>`
          )
          .join('');
        return (
          `<g transform="translate(${x},${y})" id="${id}">` +
          `<defs>` +
          `<linearGradient id="resBody-${uid}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0%" stop-color="#F5E2B8"/><stop offset="55%" stop-color="#DCB377"/><stop offset="100%" stop-color="#BE914E"/>` +
          `</linearGradient>` +
          `</defs>` +
          `<line x1="-40" y1="0" x2="-20" y2="0" stroke="#B0B7BD" stroke-width="3" stroke-linecap="round"/>` +
          `<line x1="20" y1="0" x2="40" y2="0" stroke="#B0B7BD" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M -20,-5 Q -20,-8 -16,-8 L 16,-8 Q 20,-8 20,-5 L 20,5 Q 20,8 16,8 L -16,8 Q -20,8 -20,5 Z" fill="url(#resBody-${uid})" stroke="#8A6335" stroke-width="0.9"/>` +
          bandMarkup +
          `<line x1="-15" y1="-5.5" x2="15" y2="-5.5" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.35"/>` +
          pinCircles(RESISTOR_PINS) +
          (Math.abs(rot % 180) === 90
            ? uprightLabel(16, 0, rot, `${id} · ${ohms}`, { size: 8, anchor: 'start' })
            : uprightLabel(0, -11, rot, `${id} · ${ohms}`, { size: 8 })) +
          `</g>`
        );
      },
    }),
  },
};

export type { ComponentSpec };
