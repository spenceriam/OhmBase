import { getBoard, getPart } from '@ohmbase/library';
import type { Netlist } from '@ohmbase/netlist';
import type { SimEngine, SimInputs, SimState } from './types';

const LED_LIBS = new Set(['led_5mm', 'led']);
const BUZZER_LIBS = new Set(['buzzer', 'piezo']);
const OUTPUT_DEVICE_LIBS = new Set([...LED_LIBS, ...BUZZER_LIBS]);
const BUTTON_LIBS = new Set(['button_6mm', 'button']);

function buildAdjacency(netlist: Netlist): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(b);
  };
  for (const net of netlist.nets) {
    for (let i = 0; i < net.pins.length; i++) {
      for (let j = i + 1; j < net.pins.length; j++) {
        link(net.pins[i]!, net.pins[j]!);
        link(net.pins[j]!, net.pins[i]!);
      }
    }
  }
  for (const part of netlist.parts) {
    const def = getPart(part.lib);
    if (!def) continue;
    const pins = def.pins.map((p) => `${part.ref}.${p.id}`);
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        link(pins[i]!, pins[j]!);
        link(pins[j]!, pins[i]!);
      }
    }
  }
  return adj;
}

function reachablePart(netlist: Netlist, adj: Map<string, Set<string>>, start: string, libs: Set<string>): string | null {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    const ref = cur.split('.')[0]!;
    const part = netlist.parts.find((p) => p.ref === ref);
    if (part && libs.has(part.lib)) return ref;
    for (const nb of adj.get(cur) ?? []) {
      if (!seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return null;
}

/**
 * Deterministic logic/analog model. Mirrors the codegen behavior so the simulation and the .ino
 * always agree: button (INPUT_PULLUP, active-low) drives the LED; with no input, the LED blinks.
 */
export const lightweightEngine: SimEngine = {
  id: 'lightweight',
  evaluate(netlist: Netlist, inputs: SimInputs): SimState {
    const adj = buildAdjacency(netlist);
    const boardRef = getBoard(netlist.board)?.ref ?? 'UNO';
    const fw = netlist.firmware_contract.pins;
    const outputPins = Object.keys(fw).filter((p) => fw[p] === 'OUTPUT');
    const inputPins = Object.keys(fw).filter((p) => fw[p] !== 'OUTPUT');
    const pressed = new Set(inputs.pressedRefs);

    const anyInputActive = inputPins.some((pin) => {
      const btn = reachablePart(netlist, adj, `${boardRef}.${pin}`, BUTTON_LIBS);
      return btn ? pressed.has(btn) : false;
    });
    const hasInput = inputPins.length > 0;
    const blinkOn = Math.floor(inputs.timeMs / 500) % 2 === 0;

    const pinHigh: Record<string, boolean> = {};
    const ledLit: string[] = [];
    const serial: string[] = [];

    for (const pin of outputPins) {
      const high = hasInput ? anyInputActive : blinkOn;
      pinHigh[pin] = high;
      const dev = reachablePart(netlist, adj, `${boardRef}.${pin}`, OUTPUT_DEVICE_LIBS);
      if (dev && high) ledLit.push(dev);
    }
    for (const pin of inputPins) {
      const btn = reachablePart(netlist, adj, `${boardRef}.${pin}`, BUTTON_LIBS);
      // INPUT_PULLUP reads HIGH when the button is not pressed, LOW when pressed.
      pinHigh[pin] = btn ? !pressed.has(btn) : true;
    }

    if (ledLit.length) serial.push(`${ledLit.join(', ')}: ON`);
    else if (outputPins.length) serial.push('LEDs: OFF');

    return { ledLit, pressed: [...pressed], pinHigh, serial };
  },
};

/**
 * Map REAL firmware pin states (from AVR8js executing the actual .hex) onto the canvas: which
 * output device is active, plus a physics check. Digital truth comes from silicon; this only
 * resolves which part the pin drives. (BUILD_SPEC: results must reflect real hardware.)
 */
export function firmwareToSimState(netlist: Netlist, pinHigh: Record<string, boolean>, pressedRefs: string[]): SimState {
  const adj = buildAdjacency(netlist);
  const boardRef = getBoard(netlist.board)?.ref ?? 'UNO';
  const ledLit: string[] = [];
  const serial: string[] = [];
  for (const [pin, mode] of Object.entries(netlist.firmware_contract.pins)) {
    if (mode !== 'OUTPUT' || !pinHigh[pin]) continue;
    const dev = reachablePart(netlist, adj, `${boardRef}.${pin}`, OUTPUT_DEVICE_LIBS);
    if (dev) ledLit.push(dev);
  }
  serial.push(ledLit.length ? `${ledLit.join(', ')}: ON` : 'LEDs: OFF');
  return { ledLit, pressed: [...pressedRefs], pinHigh, serial };
}

/** Board input pins and the button each is connected to — used to feed presses into AVR8js. */
export function inputPins(netlist: Netlist): Array<{ pin: string; partRef: string }> {
  const adj = buildAdjacency(netlist);
  const boardRef = getBoard(netlist.board)?.ref ?? 'UNO';
  const out: Array<{ pin: string; partRef: string }> = [];
  for (const [pin, mode] of Object.entries(netlist.firmware_contract.pins)) {
    if (mode === 'OUTPUT') continue;
    const ref = reachablePart(netlist, adj, `${boardRef}.${pin}`, BUTTON_LIBS);
    if (ref) out.push({ pin, partRef: ref });
  }
  return out;
}
