// @ohmbase/codegen — generates the Arduino .ino sketch from a netlist (BUILD_SPEC §8.7).
// The code is a projection of the netlist: regenerated on every change, so it never drifts.
import { getBoard, getPart } from '@ohmbase/library';
import { partRef } from '@ohmbase/netlist';
import type { Netlist } from '@ohmbase/netlist';

export const CODEGEN_VERSION = '0.2.0';

export interface CodeLine {
  text: string;
  /** Net this line refers to — used for hover↔net glow in the Code panel. */
  netId?: string;
}

export interface CodeModel {
  lines: CodeLine[];
}

const OUTPUT_LIBS = new Set(['led_5mm', 'led', 'buzzer', 'piezo']);
const BUZZER_LIBS = new Set(['buzzer', 'piezo']);
const INPUT_LIBS = new Set(['button_6mm', 'button', 'potentiometer']);

function pinExpr(pid: string): string {
  const d = /^D(\d+)$/.exec(pid);
  if (d) return d[1]!;
  const g = /^GPIO(\d+)$/.exec(pid);
  if (g) return g[1]!; // ESP32 GPIO<n> -> n
  return pid; // A0.. stay symbolic (valid Arduino constants)
}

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

/** BFS from a board pin to the nearest part whose lib is in `libs`; returns its ref. */
function reachablePart(netlist: Netlist, startPin: string, libs: Set<string>): string | null {
  const adj = buildAdjacency(netlist);
  const seen = new Set([startPin]);
  const queue = [startPin];
  while (queue.length) {
    const cur = queue.shift()!;
    const ref = partRef(cur);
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

function netOfPin(netlist: Netlist, full: string): string | undefined {
  return netlist.nets.find((n) => n.pins.includes(full))?.name;
}

export function generateCode(netlist: Netlist): CodeModel {
  const board = getBoard(netlist.board);
  const boardRef = board?.ref ?? 'UNO';
  const fw = netlist.firmware_contract.pins;
  const lines: CodeLine[] = [];

  const outputs = Object.keys(fw).filter((p) => fw[p] === 'OUTPUT');
  const inputs = Object.keys(fw).filter((p) => fw[p] !== 'OUTPUT');

  const nameFor = (pin: string, libs: Set<string>, fallback: string): string => {
    const ref = reachablePart(netlist, `${boardRef}.${pin}`, libs);
    return ref ?? `${fallback}_${pin}`;
  };

  const outVars = outputs.map((pin) => {
    const ref = reachablePart(netlist, `${boardRef}.${pin}`, OUTPUT_LIBS);
    const part = ref ? netlist.parts.find((p) => p.ref === ref) : undefined;
    const kind: 'led' | 'buzzer' = part && BUZZER_LIBS.has(part.lib) ? 'buzzer' : 'led';
    return { pin, name: ref ?? `OUT_${pin}`, net: netOfPin(netlist, `${boardRef}.${pin}`), kind };
  });
  const inVars = inputs.map((pin) => ({ pin, name: nameFor(pin, INPUT_LIBS, 'IN'), mode: fw[pin]!, net: netOfPin(netlist, `${boardRef}.${pin}`) }));

  if (netlist.intent) lines.push({ text: `// ${netlist.intent}` });
  if (outVars.length || inVars.length) lines.push({ text: '' });

  for (const v of outVars) lines.push({ text: `const int ${v.name} = ${pinExpr(v.pin)};`, netId: v.net });
  for (const v of inVars) lines.push({ text: `const int ${v.name} = ${pinExpr(v.pin)};`, netId: v.net });

  lines.push({ text: '' });
  lines.push({ text: 'void setup() {' });
  for (const v of outVars) lines.push({ text: `  pinMode(${v.name}, OUTPUT);`, netId: v.net });
  for (const v of inVars) lines.push({ text: `  pinMode(${v.name}, ${v.mode});`, netId: v.net });
  lines.push({ text: '}' });
  lines.push({ text: '' });

  lines.push({ text: 'void loop() {' });
  const onLine = (v: { name: string; net?: string; kind: 'led' | 'buzzer' }, indent: string) =>
    v.kind === 'buzzer' ? { text: `${indent}tone(${v.name}, 1000);`, netId: v.net } : { text: `${indent}digitalWrite(${v.name}, HIGH);`, netId: v.net };
  const offLine = (v: { name: string; net?: string; kind: 'led' | 'buzzer' }, indent: string) =>
    v.kind === 'buzzer' ? { text: `${indent}noTone(${v.name});`, netId: v.net } : { text: `${indent}digitalWrite(${v.name}, LOW);`, netId: v.net };

  if (inVars.length && outVars.length) {
    const inp = inVars[0]!;
    const active = inp.mode === 'INPUT_PULLUP' ? 'LOW' : 'HIGH';
    lines.push({ text: `  if (digitalRead(${inp.name}) == ${active}) {`, netId: inp.net });
    for (const v of outVars) lines.push(onLine(v, '    '));
    lines.push({ text: '  } else {' });
    for (const v of outVars) lines.push(offLine(v, '    '));
    lines.push({ text: '  }' });
  } else if (outVars.length) {
    for (const v of outVars) lines.push(onLine(v, '  '));
    lines.push({ text: '  delay(500);' });
    for (const v of outVars) lines.push(offLine(v, '  '));
    lines.push({ text: '  delay(500);' });
  } else {
    lines.push({ text: '  // Add components to generate behavior.' });
  }
  lines.push({ text: '}' });

  return { lines };
}

export function codeToString(model: CodeModel): string {
  return model.lines.map((l) => l.text).join('\n');
}
