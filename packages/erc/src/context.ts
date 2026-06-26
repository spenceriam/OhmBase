import { getBoard, getBoardPin, getPart } from '@ohmbase/library';
import { equipotentialGroups, partRef, pinId } from '@ohmbase/netlist';
import type { BoardDef, PartDef, PinRole } from '@ohmbase/library';
import type { Net, Netlist } from '@ohmbase/netlist';

/** Shared analysis context built once per ERC run. */
export interface ErcContext {
  netlist: Netlist;
  board: BoardDef | null;
  groups: string[][];
  isBoardRef(ref: string): boolean;
  partDefOf(ref: string): PartDef | null;
  boardPinRole(pinId: string): PinRole | undefined;
  netOf(full: string): Net | undefined;
  reachable(start: string): Set<string>;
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

export function buildContext(netlist: Netlist): ErcContext {
  const board = getBoard(netlist.board);
  const groups = equipotentialGroups(netlist);
  const adj = buildAdjacency(netlist);
  const partByRef = new Map(netlist.parts.map((p) => [p.ref, p]));

  return {
    netlist,
    board,
    groups,
    isBoardRef: (ref) => !!board && ref === board.ref,
    partDefOf: (ref) => {
      const p = partByRef.get(ref);
      return p ? getPart(p.lib) : null;
    },
    boardPinRole: (pid) => (board ? getBoardPin(board, pid)?.role : undefined),
    netOf: (full) => netlist.nets.find((n) => n.pins.includes(full)),
    reachable: (start) => {
      const seen = new Set([start]);
      const queue = [start];
      while (queue.length) {
        const cur = queue.shift()!;
        for (const nb of adj.get(cur) ?? []) {
          if (!seen.has(nb)) {
            seen.add(nb);
            queue.push(nb);
          }
        }
      }
      return seen;
    },
  };
}

export function parseOhms(value?: string): number | undefined {
  if (!value) return undefined;
  const m = /^([\d.]+)\s*(k|m)?(?:ohm)?$/i.exec(value.trim());
  if (!m) return undefined;
  let n = parseFloat(m[1]!);
  const u = (m[2] ?? '').toLowerCase();
  if (u === 'k') n *= 1000;
  if (u === 'm') n *= 1_000_000;
  return n;
}

/** LED forward current in mA: I = (Vcc − Vf) / R. */
export function ledCurrentMa(vcc: number, vf: number, ohms: number): number {
  if (ohms <= 0) return Infinity;
  return ((vcc - vf) / ohms) * 1000;
}

export function isBoardPinRole(ctx: ErcContext, full: string, role: PinRole): boolean {
  return ctx.isBoardRef(partRef(full)) && ctx.boardPinRole(pinId(full)) === role;
}
