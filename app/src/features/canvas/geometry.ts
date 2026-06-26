import { getBoard, getPart } from '@ohmbase/library';
import { pinPosition } from '@ohmbase/router';
import type { ProjectDocument } from '@ohmbase/netlist';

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

export interface PinDot {
  ref: string;
  pin: string;
  label: string;
  at: Pt;
  role: string;
}

/** Pin anchor points to draw as dots + labels. Board pins shown only if wired (unless `all`). */
export function pinDots(doc: ProjectDocument, all = false): PinDot[] {
  const dots: PinDot[] = [];
  const board = getBoard(doc.board);
  const used = new Set(doc.netlist.nets.flatMap((n) => n.pins));

  for (const pl of doc.layout.placements) {
    if (board && pl.ref === board.ref) {
      for (const bp of board.pins) {
        const full = `${board.ref}.${bp.id}`;
        if (!all && !used.has(full)) continue;
        const at = pinPosition(doc.netlist, doc.layout, full);
        if (at) dots.push({ ref: pl.ref, pin: bp.id, label: bp.id, at, role: bp.role });
      }
      continue;
    }
    const part = doc.netlist.parts.find((p) => p.ref === pl.ref);
    const def = part ? getPart(part.lib) : null;
    if (!def) continue;
    for (const pp of def.pins) {
      const at = pinPosition(doc.netlist, doc.layout, `${pl.ref}.${pp.id}`);
      if (at) dots.push({ ref: pl.ref, pin: pp.id, label: pp.label ?? pp.id, at, role: pp.role });
    }
  }
  return dots;
}

/** The auto-fit viewBox rect that frames the whole circuit (board bounds + every pin) with padding. */
export function fitViewBoxRect(doc: ProjectDocument, pad = 90): Rect {
  const pts: Pt[] = [];
  const board = getBoard(doc.board);
  for (const pl of doc.layout.placements) {
    if (board && pl.ref === board.ref) {
      pts.push({ x: pl.x, y: pl.y }, { x: pl.x + board.width, y: pl.y + board.height });
    }
  }
  // Include all part pins (whether wired or not) so loose dropped parts stay in frame.
  for (const dot of pinDots(doc, true)) pts.push(dot.at);

  if (pts.length === 0) return { x: 0, y: 0, w: 800, h: 500 };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
}

export function fitViewBox(doc: ProjectDocument, pad = 90): string {
  const r = fitViewBoxRect(doc, pad);
  return `${r.x} ${r.y} ${r.w} ${r.h}`;
}
