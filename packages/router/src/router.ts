// Deterministic orthogonal router (BUILD_SPEC §11.4). Produces 2–3 scored layout variants of the
// same netlist; colors are assigned by net role and are never themeable.
import type { Layout, Netlist, RouteVariant, WirePath } from '@ohmbase/netlist';
import { netRole, partRects, pinEscapeDir, pinPosition, WIRE_COLORS } from './geometry';
import type { Pt, Rect } from './geometry';

// How far a wire travels straight out of a pin before turning (keeps it clear of the part body).
const ESCAPE = 22;
// Spacing between parallel wire channels, so wires leaving the same direction don't overlap.
const LANE_GAP = 14;

interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

type Order = 'hv' | 'vh';

function segLen(s: Seg): number {
  return Math.abs(s.x2 - s.x1) + Math.abs(s.y2 - s.y1);
}

function isHorizontal(s: Seg): boolean {
  return s.y1 === s.y2;
}

function routeOrder(a: Pt, b: Pt, order: Order): Seg[] {
  const corner = order === 'hv' ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
  return [
    { x1: a.x, y1: a.y, x2: corner.x, y2: corner.y },
    { x1: corner.x, y1: corner.y, x2: b.x, y2: b.y },
  ];
}

function segToPath(segs: Seg[]): string {
  if (segs.length === 0) return '';
  const first = segs[0]!;
  let d = `M ${first.x1} ${first.y1}`;
  for (const s of segs) d += ` L ${s.x2} ${s.y2}`;
  return d;
}

/** Does a segment pass through a rect's interior (inset to ignore pin-adjacent grazing)? */
function rectHit(s: Seg, r: Rect, inset = 8): boolean {
  const x0 = r.x + inset;
  const y0 = r.y + inset;
  const x1 = r.x + r.w - inset;
  const y1 = r.y + r.h - inset;
  if (x1 <= x0 || y1 <= y0) return false;
  const sx0 = Math.min(s.x1, s.x2);
  const sx1 = Math.max(s.x1, s.x2);
  const sy0 = Math.min(s.y1, s.y2);
  const sy1 = Math.max(s.y1, s.y2);
  return sx0 < x1 && sx1 > x0 && sy0 < y1 && sy1 > y0;
}

function hitsRects(segs: Seg[], rects: Rect[], inset = 8): number {
  let n = 0;
  for (const s of segs) for (const r of rects) if (rectHit(s, r, inset)) n += 1;
  return n;
}

/** Perpendicular crossing of two axis-aligned segments. */
function segCross(a: Seg, b: Seg): boolean {
  if (isHorizontal(a) === isHorizontal(b)) return false;
  const h = isHorizontal(a) ? a : b;
  const v = isHorizontal(a) ? b : a;
  const hx0 = Math.min(h.x1, h.x2);
  const hx1 = Math.max(h.x1, h.x2);
  const vy0 = Math.min(v.y1, v.y2);
  const vy1 = Math.max(v.y1, v.y2);
  return v.x1 > hx0 && v.x1 < hx1 && h.y1 > vy0 && h.y1 < vy1;
}

function pickOrder(a: Pt, b: Pt, rects: Rect[]): Order {
  // Strict inset (4): treat near-boundary grazing of a part as a hit, so wires route around parts
  // instead of hugging an edge that the part art would occlude.
  const hHits = hitsRects(routeOrder(a, b, 'hv'), rects, 4);
  const vHits = hitsRects(routeOrder(a, b, 'vh'), rects, 4);
  return vHits < hHits ? 'vh' : 'hv';
}

interface BuiltVariant {
  variant: RouteVariant;
  obstacle: number;
}

function buildVariant(
  id: 'A' | 'B' | 'C',
  strategy: 'auto' | Order,
  netlist: Netlist,
  layout: Layout,
  rects: Rect[],
  meta: { name: string; sub: string },
): BuiltVariant {
  const segmentsByNet: Record<string, WirePath[]> = {};
  const all: Array<{ seg: Seg; net: string }> = [];
  let totalLen = 0;
  let obstacle = 0;

  // Assign each escape a distinct lane per direction so parallel trunk wires never overlap. A pin
  // shared by several edges (a junction) keeps ONE lane, so its stubs coincide into a single line
  // instead of running parallel.
  const lane: Record<'up' | 'down' | 'left' | 'right', number> = { up: 0, down: 0, left: 0, right: 0 };
  const escCache = new Map<string, number>();
  const dirKey = (e: Pt): 'up' | 'down' | 'left' | 'right' =>
    e.y < 0 ? 'up' : e.y > 0 ? 'down' : e.x < 0 ? 'left' : 'right';
  const escLen = (ref: string, e: Pt): number => {
    const cached = escCache.get(ref);
    if (cached !== undefined) return cached;
    const len = ESCAPE + lane[dirKey(e)]++ * LANE_GAP;
    escCache.set(ref, len);
    return len;
  };

  for (const net of netlist.nets) {
    const role = netRole(net, netlist);
    const color = WIRE_COLORS[role];
    const nodes = net.pins
      .map((ref) => ({ ref, pos: pinPosition(netlist, layout, ref) }))
      .filter((n): n is { ref: string; pos: Pt } => n.pos !== null);
    if (nodes.length < 2) {
      segmentsByNet[net.name] = [];
      continue;
    }
    const ordered = [...nodes].sort((m, n) => m.pos.x - n.pos.x || m.pos.y - n.pos.y);
    const paths: WirePath[] = [];
    for (let i = 1; i < ordered.length; i++) {
      const A = ordered[i - 1]!;
      const B = ordered[i]!;
      const ea = pinEscapeDir(netlist, A.ref);
      const eb = pinEscapeDir(netlist, B.ref);
      // Stub straight out of each pin onto its own lane, then route between the escape points so the
      // wire never tunnels under a part body and parallel wires never overlap.
      const la = escLen(A.ref, ea);
      const lb = escLen(B.ref, eb);
      const a2: Pt = { x: A.pos.x + ea.x * la, y: A.pos.y + ea.y * la };
      const b2: Pt = { x: B.pos.x + eb.x * lb, y: B.pos.y + eb.y * lb };
      const order = strategy === 'auto' ? pickOrder(a2, b2, rects) : strategy;
      const segs: Seg[] = [
        { x1: A.pos.x, y1: A.pos.y, x2: a2.x, y2: a2.y },
        ...routeOrder(a2, b2, order),
        { x1: b2.x, y1: b2.y, x2: B.pos.x, y2: B.pos.y },
      ];
      for (const s of segs) {
        totalLen += segLen(s);
        all.push({ seg: s, net: net.name });
      }
      obstacle += hitsRects(segs, rects);
      paths.push({ d: segToPath(segs), role, color });
    }
    segmentsByNet[net.name] = paths;
  }

  let crossings = 0;
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const ai = all[i]!;
      const aj = all[j]!;
      if (ai.net !== aj.net && segCross(ai.seg, aj.seg)) crossings += 1;
    }
  }

  return {
    obstacle,
    variant: {
      id,
      segmentsByNet,
      score: { length: Math.round(totalLen), crossings, tutorialSimilarity: id === 'C' ? 1 : 0 },
      recommended: false,
      meta,
    },
  };
}

function scoreOf(b: BuiltVariant): number {
  return b.variant.score.length + b.variant.score.crossings * 120 + b.obstacle * 600;
}

/** Route a netlist into 2–3 scored variants. The lowest-scored is marked recommended (BUILD_SPEC §9.2). */
export function routeNetlist(netlist: Netlist, layout: Layout): RouteVariant[] {
  const rects = partRects(netlist, layout);
  const built: BuiltVariant[] = [
    buildVariant('A', 'auto', netlist, layout, rects, { name: 'A', sub: 'Shortest wires · no crossings' }),
    buildVariant('B', 'vh', netlist, layout, rects, { name: 'B', sub: 'Vertical-first · breadboard feel' }),
    buildVariant('C', 'hv', netlist, layout, rects, { name: 'C', sub: 'Tutorial layout · horizontal-first' }),
  ];

  let bestIdx = 0;
  for (let i = 1; i < built.length; i++) {
    if (scoreOf(built[i]!) < scoreOf(built[bestIdx]!)) bestIdx = i;
  }

  return built.map((b, i) => ({ ...b.variant, recommended: i === bestIdx }));
}
