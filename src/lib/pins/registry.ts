import { componentLibrary } from '@/lib/component-library';
import type {
  CanvasComponent,
  ComponentCategory,
  ComponentSpec,
  PinDef,
  PinElectricalType,
} from '@/lib/types';

export interface ResolvedSpec {
  spec: ComponentSpec;
  category: ComponentCategory;
  id: string;
  fullType: string;
}

/** Aliases accepted for AI-produced component type names. */
const TYPE_ALIASES: Record<string, string> = {
  arduino_uno: 'boards/arduino_uno',
  arduino_uno_r3: 'boards/arduino_uno',
  arduino: 'boards/arduino_uno',
  uno: 'boards/arduino_uno',
  boards_arduino_uno: 'boards/arduino_uno',
  led: 'output/led',
  led_standard: 'output/led',
  led_5mm: 'output/led',
  resistor: 'passive/resistor',
  resistor_current_limiting: 'passive/resistor',
  resistor_pullup: 'passive/resistor',
  resistor_pulldown: 'passive/resistor',
  button: 'input/button',
  button_tactile: 'input/button',
  pushbutton: 'input/button',
  push_button: 'input/button',
  battery_9v: 'power/battery_9v',
  battery: 'power/battery_9v',
  '9v_battery': 'power/battery_9v',
  potentiometer: 'input/potentiometer',
  potentiometer_linear: 'input/potentiometer',
  pot: 'input/potentiometer',
};

function cleanType(type: string): string {
  return type.trim().toLowerCase().replace(/\s+/g, '_');
}

export function getSpecByType(type: string | undefined | null): ResolvedSpec | null {
  if (!type) return null;
  const raw = type.trim();
  if (!raw) return null;

  // Direct category/id lookup
  const [maybeCategory, maybeId] = raw.split('/');
  if (maybeId) {
    const cat = maybeCategory.toLowerCase() as ComponentCategory;
    const found = componentLibrary[cat]?.[maybeId];
    if (found) return { spec: found, category: cat, id: maybeId, fullType: `${cat}/${maybeId}` };
  }

  // Bare id search
  for (const category of Object.keys(componentLibrary) as ComponentCategory[]) {
    const found = componentLibrary[category]?.[raw];
    if (found) return { spec: found, category, id: raw, fullType: `${category}/${raw}` };
  }

  // Alias table (normalise case/separators)
  const cleaned = cleanType(raw);
  const aliased = TYPE_ALIASES[cleaned] ?? TYPE_ALIASES[cleaned.replace(/\//g, '_')];
  if (aliased) {
    const [cat, id] = aliased.split('/');
    const spec = componentLibrary[cat as ComponentCategory]?.[id];
    if (spec) {
      return { spec, category: cat as ComponentCategory, id, fullType: aliased };
    }
  }

  // Bare id case-insensitive fallback
  for (const category of Object.keys(componentLibrary) as ComponentCategory[]) {
    for (const [id, spec] of Object.entries(componentLibrary[category])) {
      if (id.toLowerCase() === cleaned) {
        return { spec, category, id, fullType: `${category}/${id}` };
      }
    }
  }

  return null;
}

export function getSpecForComponent(component: CanvasComponent | undefined | null): ResolvedSpec | null {
  if (!component) return null;
  return getSpecByType(component.libraryComponentId);
}

function cleanPin(raw: string): string {
  return raw.toLowerCase().replace(/[\s_\-]+/g, '');
}

/**
 * Map an arbitrary pin string (from AI output or a user) to a canonical pin id
 * on the given spec. Returns null if the pin does not exist.
 */
export function normalizePin(spec: ComponentSpec, rawPin: string | undefined | null): string | null {
  if (rawPin === undefined || rawPin === null) return null;
  const raw = String(rawPin).trim();
  if (!raw) return null;

  if (spec.pinDefs?.[raw]) return raw;

  // Exact case-insensitive match first so punctuation aliases like "+" and "-" work
  const rawLower = raw.toLowerCase();
  for (const pin of Object.values(spec.pinDefs ?? {})) {
    if (pin.id.toLowerCase() === rawLower) return pin.id;
    for (const alias of pin.aliases ?? []) {
      if (alias.toLowerCase() === rawLower) return pin.id;
    }
  }

  const cleaned = cleanPin(raw);
  if (!cleaned) return null;

  // Exact / alias match (case and separator insensitive)
  for (const pin of Object.values(spec.pinDefs ?? {})) {
    if (cleanPin(pin.id) === cleaned) return pin.id;
    for (const alias of pin.aliases ?? []) {
      if (cleanPin(alias) === cleaned) return pin.id;
    }
  }

  // Arduino style numeric pins: "13" / "d13" -> D13
  const compact = raw.replace(/\s+/g, '');
  const dm = /^d?(\d{1,2})$/i.exec(compact);
  if (dm) {
    const candidate = `D${parseInt(dm[1], 10)}`;
    if (spec.pinDefs?.[candidate]) return candidate;
  }

  // Analog pins: "a0" -> A0
  const am = /^a(\d{1,2})$/i.exec(compact);
  if (am) {
    const candidate = `A${parseInt(am[1], 10)}`;
    if (spec.pinDefs?.[candidate]) return candidate;
  }

  return null;
}

export function getPinDef(spec: ComponentSpec, pinId: string): PinDef | undefined {
  return spec.pinDefs?.[pinId];
}

export function getPinType(spec: ComponentSpec, pinId: string): PinElectricalType {
  const pin = getPinDef(spec, pinId);
  if (pin) return pin.type;
  // Fallback heuristics for legacy specs
  const upper = pinId.toUpperCase();
  if (upper.startsWith('GND') || upper === 'NEGATIVE' || upper === 'CATHODE') return 'ground';
  if (['5V', '3.3V', 'VIN', 'VCC', 'POSITIVE'].includes(upper)) return 'power';
  if (/^A\d+$/.test(upper)) return 'analog';
  if (/^D\d+$/.test(upper)) return 'digital';
  return 'signal';
}

export function isGroundPin(spec: ComponentSpec, pinId: string): boolean {
  return getPinType(spec, pinId) === 'ground';
}

export function isPowerPin(spec: ComponentSpec, pinId: string): boolean {
  return getPinType(spec, pinId) === 'power';
}

export function isAnalogPin(spec: ComponentSpec, pinId: string): boolean {
  return getPinType(spec, pinId) === 'analog';
}

export function listLibraryTypes(): ResolvedSpec[] {
  const out: ResolvedSpec[] = [];
  for (const category of Object.keys(componentLibrary) as ComponentCategory[]) {
    for (const [id, spec] of Object.entries(componentLibrary[category])) {
      out.push({ spec, category, id, fullType: `${category}/${id}` });
    }
  }
  return out;
}

export function defaultWireColorForPins(fromType: PinElectricalType, toType: PinElectricalType): string {
  const types = [fromType, toType];
  if (types.includes('ground')) return '#000000';
  if (types.includes('power')) return '#DC3545';
  if (types.includes('analog')) return '#28A745';
  return '#0066CC';
}
