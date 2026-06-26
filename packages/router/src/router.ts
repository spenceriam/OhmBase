// Deterministic orthogonal router (BUILD_SPEC §11.4). Produces 2–3 scored layout variants of the
// same netlist; colors are assigned by net role and are never themeable.
//
// Pipeline per edge: stub out of each pin (escape), route an L between the escape points, then a
// global DECONFLICTION pass nudges any two collinear segments from different nets off each other so
// no two wires ever run on top of one another. Pin endpoints (the wire's first/last point) never
// move, so wires always terminate exactly at pin centers.
import type { Layout, Netlist, RouteVariant, WirePath } from '@ohmbase/netlist';
import { netRole, partRects, pinEscapeDir, pinPosition, WIRE_COLORS } from './geometry';
import type { NetRole, Pt, Rect } from './geometry';

const ESCAPE = 22; // straight run out of a pin before the first turn (clears the part body)
const LANE_GAP = 14; // spacing between parallel wire channels

interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
type Order = 'hv' | 'vh';
type Dir = 'up' | 'down' | 'left' | 'right';

function segLen(s: Seg): number {
  return Math.abs(s.x2 - s.x1) + Math.abs(s.y2 - s.y1);
}
function isHorizontal(s: Seg): boolean {
  return s.y1 === s.y2;
}
function routeOrder(a: Pt, b: Pt, order: Order): Seg[] {
  const c = order === 'hv' ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
  return [
    { x1: a.x, y1: a.y, x2: c.x, y2: c.y },
    { x1: c.x, y1: c.y, x2: b.x, y2: b.y },
  ];
}

function rectHit(s: Seg, r: Rect, inset = 8): boolean {
  const x0 = r.x + inset;
  const y0 = r.y + inset;
  const x1 = r.x + r.w - inset;
  const y1 = r.y + r.h - inset;
  if (x1 <= x0 || y1 <= y0) return false;
  return Math.min(s.x1, s.x2) < x1 && Math.max(s.x1, s.x2) > x0 && Math.min(s.y1, s.y2) < y1 && Math.max(s.y1, s.y2) > y0;
}
function hitsRects(segs: Seg[], rects: Rect[], inset = 8): number {
  let n = 0;
  for (const s of segs) for (const r of rects) if (rectHit(s, r, inset)) n += 1;
  return n;
}
function segCross(a: Seg, b: Seg): boolean {
  if (isHorizontal(a) === isHorizontal(b)) return false;
  const h = isHorizontal(a) ? a : b;
  const v = isHorizontal(a) ? b : a;
  return v.x1 > Math.min(h.x1, h.x2) && v.x1 < Math.max(h.x1, h.x2) && h.y1 > Math.min(v.y1, v.y2) && h.y1 < Math.max(v.y1, v.y2);
}
function pickOrder(a: Pt, b: Pt, rects: Rect[]): Order {
  // Strict inset (4): grazing a part edge counts as a hit, so wires route around parts rather than
  // hugging an edge the part art would occlude.
  return hitsRects(routeOrder(a, b, 'vh'), rects, 4) < hitsRects(routeOrder(a, b, 'hv'), rects, 4) ? 'vh' : 'hv';
}

/* ---------- polyline helpers ---------- */
function orient(p: Pt, q: Pt): 'h' | 'v' | '0' {
  if (p.y === q.y && p.x !== q.x) return 'h';
  if (p.x === q.x && p.y !== q.y) return 'v';
  return '0';
}
function dedupe(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const last = out[out.length - 1];
    if (!last || last.x !== p.x || last.y !== p.y) out.push(p);
  }
  return out;
}
function ptsToPath(pts: Pt[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0]!.x} ${pts[0]!.y}`;
  for (let i = 1; i < pts.length; i++) d += ` L ${pts[i]!.x} ${pts[i]!.y}`;
  return d;
}
function polyToSegs(pts: Pt[]): Seg[] {
  const segs: Seg[] = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push({ x1: pts[i]!.x, y1: pts[i]!.y, x2: pts[i + 1]!.x, y2: pts[i + 1]!.y });
  return segs;
}
function rangeOverlap(a0: number, a1: number, b0: number, b1: number): number {
  return Math.min(Math.max(a0, a1), Math.max(b0, b1)) - Math.max(Math.min(a0, a1), Math.min(b0, b1));
}

interface EdgeLine {
  net: string;
  role: NetRole;
  color: string;
  pts: Pt[];
}

/**
 * Shift the interior segment i (pts[i]→pts[i+1]) onto a parallel channel. Only interior segments
 * with perpendicular neighbours move, so the polyline stays orthogonal and the pin endpoints
 * (first/last points) never move.
 */
function nudge(pts: Pt[], i: number, delta: number): boolean {
  if (i <= 0 || i >= pts.length - 2) return false; // never move the pin stubs
  const o = orient(pts[i]!, pts[i + 1]!);
  const prev = orient(pts[i - 1]!, pts[i]!);
  const next = orient(pts[i + 1]!, pts[i + 2]!);
  if (o === 'h' && prev === 'v' && next === 'v') {
    pts[i] = { x: pts[i]!.x, y: pts[i]!.y + delta };
    pts[i + 1] = { x: pts[i + 1]!.x, y: pts[i + 1]!.y + delta };
    return true;
  }
  if (o === 'v' && prev === 'h' && next === 'h') {
    pts[i] = { x: pts[i]!.x + delta, y: pts[i]!.y };
    pts[i + 1] = { x: pts[i + 1]!.x + delta, y: pts[i + 1]!.y };
    return true;
  }
  return false;
}

/** Nudge collinear segments from different nets off each other until none overlap (bounded). */
function deconflict(edges: EdgeLine[]): void {
  for (let pass = 0; pass < 16; pass++) {
    let changed = false;
    for (let p = 0; p < edges.length; p++) {
      for (let q = p + 1; q < edges.length; q++) {
        if (edges[p]!.net === edges[q]!.net) continue;
        const A = edges[p]!.pts;
        const B = edges[q]!.pts;
        for (let i = 0; i < A.length - 1; i++) {
          for (let j = 0; j < B.length - 1; j++) {
            const a0 = A[i]!;
            const a1 = A[i + 1]!;
            const b0 = B[j]!;
            const b1 = B[j + 1]!;
            const oa = orient(a0, a1);
            const ob = orient(b0, b1);
            const overlapH = oa === 'h' && ob === 'h' && a0.y === b0.y && rangeOverlap(a0.x, a1.x, b0.x, b1.x) > 1;
            const overlapV = oa === 'v' && ob === 'v' && a0.x === b0.x && rangeOverlap(a0.y, a1.y, b0.y, b1.y) > 1;
            if (overlapH || overlapV) {
              if (nudge(A, i, LANE_GAP) || nudge(B, j, LANE_GAP) || nudge(A, i, -LANE_GAP) || nudge(B, j, -LANE_GAP)) {
                changed = true;
              }
            }
          }
        }
      }
    }
    if (!changed) break;
  }
}

interface BuiltVariant {
  variant: RouteVariant;
  obstacle: number;
}

interface VariantConfig {
  escape: number;
  gap: number;
  meta: { name: string; sub: string };
}

function buildVariant(
  id: 'A' | 'B' | 'C',
  cfg: VariantConfig,
  netlist: Netlist,
  layout: Layout,
  rects: Rect[],
): BuiltVariant {
  // Distinct escape lane per direction; a pin shared by several edges keeps one lane (junction).
  const lane: Record<Dir, number> = { up: 0, down: 0, left: 0, right: 0 };
  const escCache = new Map<string, number>();
  const dirKey = (e: Pt): Dir => (e.y < 0 ? 'up' : e.y > 0 ? 'down' : e.x < 0 ? 'left' : 'right');
  const escLen = (ref: string, e: Pt): number => {
    const cached = escCache.get(ref);
    if (cached !== undefined) return cached;
    const len = cfg.escape + lane[dirKey(e)]++ * cfg.gap;
    escCache.set(ref, len);
    return len;
  };

  const edges: EdgeLine[] = [];
  for (const net of netlist.nets) {
    const role = netRole(net, netlist);
    const color = WIRE_COLORS[role];
    const nodes = net.pins
      .map((ref) => ({ ref, pos: pinPosition(netlist, layout, ref) }))
      .filter((n): n is { ref: string; pos: Pt } => n.pos !== null);
    if (nodes.length < 2) continue;
    const ordered = [...nodes].sort((m, n) => m.pos.x - n.pos.x || m.pos.y - n.pos.y);
    for (let i = 1; i < ordered.length; i++) {
      const A = ordered[i - 1]!;
      const B = ordered[i]!;
      const ea = pinEscapeDir(netlist, A.ref);
      const eb = pinEscapeDir(netlist, B.ref);
      const la = escLen(A.ref, ea);
      const lb = escLen(B.ref, eb);
      const a2: Pt = { x: A.pos.x + ea.x * la, y: A.pos.y + ea.y * la };
      const b2: Pt = { x: B.pos.x + eb.x * lb, y: B.pos.y + eb.y * lb };
      // Always pick the obstacle-avoiding order; deconfliction handles the rest. (Forcing an order
      // is what produced overlaps — variants differ by spacing instead.)
      const order = pickOrder(a2, b2, rects);
      const corner = order === 'hv' ? { x: b2.x, y: a2.y } : { x: a2.x, y: b2.y };
      edges.push({ net: net.name, role, color, pts: dedupe([A.pos, a2, corner, b2, B.pos]) });
    }
  }

  deconflict(edges);

  const segmentsByNet: Record<string, WirePath[]> = {};
  for (const net of netlist.nets) segmentsByNet[net.name] = [];
  const all: Array<{ seg: Seg; net: string }> = [];
  let totalLen = 0;
  let obstacle = 0;
  for (const e of edges) {
    const pts = dedupe(e.pts);
    const segs = polyToSegs(pts);
    for (const s of segs) {
      totalLen += segLen(s);
      all.push({ seg: s, net: e.net });
    }
    obstacle += hitsRects(segs, rects);
    (segmentsByNet[e.net] ??= []).push({ d: ptsToPath(pts), role: e.role, color: e.color });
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
      meta: cfg.meta,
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
    buildVariant('A', { escape: 22, gap: 14, meta: { name: 'A', sub: 'Compact wiring' } }, netlist, layout, rects),
    buildVariant('B', { escape: 40, gap: 20, meta: { name: 'B', sub: 'Roomy · breadboard feel' } }, netlist, layout, rects),
    buildVariant('C', { escape: 30, gap: 16, meta: { name: 'C', sub: 'Balanced layout' } }, netlist, layout, rects),
  ];

  let bestIdx = 0;
  for (let i = 1; i < built.length; i++) {
    if (scoreOf(built[i]!) < scoreOf(built[bestIdx]!)) bestIdx = i;
  }

  return built.map((b, i) => ({ ...b.variant, recommended: i === bestIdx }));
}
