import { NETLIST_SCHEMA } from '@ohmbase/netlist';
import { getBoard } from '@ohmbase/library';
import type { Board, Layout, Netlist, ProjectDocument } from '@ohmbase/netlist';

function boardRef(board: Board): string {
  return getBoard(board)?.ref ?? 'UNO';
}

function uid(): string {
  const c = globalThis.crypto;
  if (c && 'randomUUID' in c) return c.randomUUID();
  return `p_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/** The canonical demo: a button that lights an LED while held (BUILD_SPEC §11.1). */
export function buttonLedNetlist(): Netlist {
  return {
    schema: NETLIST_SCHEMA,
    board: 'arduino_uno_r3',
    intent: 'Push button lights an LED while held',
    parts: [
      { ref: 'R1', lib: 'resistor', value: '220ohm' },
      { ref: 'LED1', lib: 'led_5mm', value: 'red' },
      { ref: 'SW1', lib: 'button_6mm' },
    ],
    nets: [
      { name: 'LED_DRIVE', pins: ['UNO.D13', 'R1.1'] },
      { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
      { name: 'GND', pins: ['LED1.cathode', 'SW1.2', 'UNO.GND'] },
      { name: 'BTN_READ', pins: ['SW1.1', 'UNO.D2'] },
    ],
    firmware_contract: { pins: { D13: 'OUTPUT', D2: 'INPUT_PULLUP' } },
  };
}

function buttonLedLayout(): Layout {
  return {
    placements: [
      { ref: 'UNO', x: 60, y: 120, rotation: 0 },
      { ref: 'R1', x: 520, y: 170, rotation: 0 },
      { ref: 'LED1', x: 660, y: 170, rotation: 0 },
      { ref: 'SW1', x: 520, y: 360, rotation: 0 },
    ],
    protectedWires: [],
  };
}

export function newButtonLedProject(name?: string): ProjectDocument {
  const now = Date.now();
  return {
    id: uid(),
    name: name?.trim() || 'Workbench status lamp',
    board: 'arduino_uno_r3',
    netlist: buttonLedNetlist(),
    layout: buttonLedLayout(),
    code: '',
    history: [],
    createdAt: now,
    modifiedAt: now,
  };
}

export const BOARD_OPTIONS: Array<{ id: Board; name: string }> = [
  { id: 'arduino_uno_r3', name: 'Arduino Uno R3' },
  { id: 'arduino_nano', name: 'Arduino Nano' },
  { id: 'esp32_devkit', name: 'ESP32 DevKit' },
];

/** A new, empty project for the given board, carrying the description as intent so the editor can
 *  auto-generate it on open. */
export function newProject(name: string, board: Board, intent: string): ProjectDocument {
  const now = Date.now();
  return {
    id: uid(),
    name: name.trim() || 'Untitled',
    board,
    netlist: { schema: NETLIST_SCHEMA, board, intent: intent.trim(), parts: [], nets: [], firmware_contract: { pins: {} } },
    layout: { placements: [{ ref: boardRef(board), x: 60, y: 120, rotation: 0 }], protectedWires: [] },
    code: '',
    history: [],
    createdAt: now,
    modifiedAt: now,
  };
}

/** Reference-designator prefix per library part, for parts dropped onto the canvas. */
const REF_PREFIX: Record<string, string> = {
  resistor: 'R',
  led_5mm: 'LED',
  button_6mm: 'SW',
  buzzer: 'BZ',
  capacitor: 'C',
};

/** Next free reference designator for a library part (R1, R2, … / LED1, …). */
export function nextRef(parts: Array<{ ref: string }>, lib: string): string {
  const prefix = REF_PREFIX[lib] ?? (lib.replace(/[^a-z]/gi, '').slice(0, 2).toUpperCase() || 'U');
  const used = new Set(parts.map((p) => p.ref));
  let n = 1;
  while (used.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

export function newBlankProject(name: string, board: Board = 'arduino_uno_r3'): ProjectDocument {
  const now = Date.now();
  return {
    id: uid(),
    name: name.trim() || 'Untitled',
    board,
    netlist: { schema: NETLIST_SCHEMA, board, intent: '', parts: [], nets: [], firmware_contract: { pins: {} } },
    layout: { placements: [{ ref: boardRef(board), x: 60, y: 120, rotation: 0 }], protectedWires: [] },
    code: '',
    history: [],
    createdAt: now,
    modifiedAt: now,
  };
}

/** Seeded recents for an empty browser (BUILD_SPEC §7). */
export const SEED_PROJECT_NAMES = ['Workbench status lamp', 'Hallway night light', "Kids' traffic light game"];

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Deterministic-id seed projects so re-seeding (e.g. StrictMode double-run) is idempotent. */
export function seedProjects(): ProjectDocument[] {
  const now = Date.now();
  return SEED_PROJECT_NAMES.map((n, i) => ({
    ...newButtonLedProject(n),
    id: `seed-${slug(n)}`,
    createdAt: now - i * 1000,
    modifiedAt: now - i * 1000,
  }));
}
