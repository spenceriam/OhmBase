import { getBoard, getBoardPin, getPart, getPartPin } from '@ohmbase/library';
import { partRef, pinId } from '@ohmbase/netlist';
import type { Layout, Net, Netlist } from '@ohmbase/netlist';

export interface Pt {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type NetRole = 'power' | 'ground' | 'sig' | 'sig2' | 'tone';

// Fixed wire color code (BUILD_SPEC §4.3) — owned by the router, never user-themeable.
export const WIRE_COLORS: Record<NetRole, string> = {
  power: '#C0392B',
  ground: '#3B3B3B',
  sig: '#E0A23C',
  sig2: '#4178B8',
  tone: '#7E57A0',
};

/** Absolute canvas position of a pin reference ("UNO.D13", "R1.1"). Rotation is 0 for v1. */
export function pinPosition(netlist: Netlist, layout: Layout, pinRef: string): Pt | null {
  const ref = partRef(pinRef);
  const pid = pinId(pinRef);
  const pl = layout.placements.find((p) => p.ref === ref);
  if (!pl) return null;

  const board = getBoard(netlist.board);
  if (board && ref === board.ref) {
    const bp = getBoardPin(board, pid);
    return bp ? { x: pl.x + bp.x, y: pl.y + bp.y } : null;
  }
  const part = netlist.parts.find((p) => p.ref === ref);
  if (!part) return null;
  const def = getPart(part.lib);
  if (!def) return null;
  const pp = getPartPin(def, pid);
  return pp ? { x: pl.x + pp.x, y: pl.y + pp.y } : null;
}

/** Bounding rectangles of placed parts (obstacles for routing). */
export function partRects(netlist: Netlist, layout: Layout): Rect[] {
  const board = getBoard(netlist.board);
  const rects: Rect[] = [];
  for (const pl of layout.placements) {
    if (board && pl.ref === board.ref) {
      rects.push({ x: pl.x, y: pl.y, w: board.width, h: board.height });
      continue;
    }
    const part = netlist.parts.find((p) => p.ref === pl.ref);
    const def = part ? getPart(part.lib) : null;
    if (!def) continue;
    rects.push({ x: pl.x - def.width / 2, y: pl.y - def.height / 2, w: def.width, h: def.height });
  }
  return rects;
}

/**
 * Direction a wire should leave/enter a pin — pointing OUT of the part body so wires are never
 * occluded by the part art (which is drawn on top). Board header pins escape vertically (the
 * headers are on the top/bottom edges); part pins escape along their dominant anchor axis.
 */
export function pinEscapeDir(netlist: Netlist, pinRef: string): Pt {
  const ref = partRef(pinRef);
  const pid = pinId(pinRef);
  const board = getBoard(netlist.board);
  if (board && ref === board.ref) {
    const bp = getBoardPin(board, pid);
    if (!bp) return { x: 0, y: -1 };
    return { x: 0, y: bp.y < board.height / 2 ? -1 : 1 };
  }
  const part = netlist.parts.find((p) => p.ref === ref);
  const def = part ? getPart(part.lib) : null;
  const pp = def ? getPartPin(def, pid) : null;
  if (!pp) return { x: 0, y: 1 };
  if (Math.abs(pp.x) >= Math.abs(pp.y)) return { x: Math.sign(pp.x) || 1, y: 0 };
  return { x: 0, y: Math.sign(pp.y) || 1 };
}

export function netRole(net: Net, netlist: Netlist): NetRole {
  const board = getBoard(netlist.board);
  const isGround = net.pins.some((full) => {
    const r = partRef(full);
    const p = pinId(full);
    if (board && r === board.ref) return getBoardPin(board, p)?.role === 'ground';
    return p === 'cathode';
  });
  if (isGround) return 'ground';

  const isPower = net.pins.some((full) => {
    const r = partRef(full);
    const p = pinId(full);
    if (board && r === board.ref) return getBoardPin(board, p)?.role === 'power';
    return false;
  });
  if (isPower) return 'power';

  const isDigitalIn = net.pins.some((full) => {
    const r = partRef(full);
    const p = pinId(full);
    if (board && r === board.ref) {
      const mode = netlist.firmware_contract.pins[p];
      return !!mode && mode.startsWith('INPUT');
    }
    return false;
  });
  return isDigitalIn ? 'sig2' : 'sig';
}
