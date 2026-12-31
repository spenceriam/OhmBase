import type { BodyRect, CanvasComponent, ComponentSpec, PinSide, Point, Wire } from '@/lib/types';
import { getSpecForComponent } from '@/lib/pins/registry';
import {
  getBodyWorldRect,
  getPinEscapePoint,
  getPinEscapeSide,
  getPinWorldPosition,
  inflateRect,
} from '@/lib/geometry/transform';

export interface Hop {
  x: number;
  y: number;
  orientation: 'h' | 'v';
  radius: number;
  overWireId: string;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface RoutedWire {
  wireId: string;
  netId: string;
  points: Point[];
  segments: Segment[];
  hops: Hop[];
  pathD: string;
}

export interface Junction {
  x: number;
  y: number;
  netId: string;
  color: string;
  wireIds: string[];
}

export interface RoutingResult {
  wires: RoutedWire[];
  byWireId: Record<string, RoutedWire>;
  junctions: Junction[];
  warnings: string[];
}

export const ROUTING_GRID = 20;
export const ROUTE_CLEARANCE = 10;
export const PIN_ESCAPE = 20;
export const BEND_PENALTY = 100;
export const CROSS_PENALTY = 6000;
export const OVERLAP_PENALTY = 4000;
export const GROUND_ABOVE_PENALTY = 180;
export const HOP_RADIUS = 6;
export const WIRE_CORNER_RADIUS = 9;

// Direction encoding: 0=right, 1=down, 2=left, 3=up
const DIR_DX = [1, 0, -1, 0];
const DIR_DY = [0, 1, 0, -1];
const HORIZONTAL_MASK = (1 << 0) | (1 << 2);
const VERTICAL_MASK = (1 << 1) | (1 << 3);

function sideToDir(side: PinSide): number {
  switch (side) {
    case 'right':
      return 0;
    case 'bottom':
      return 1;
    case 'left':
      return 2;
    case 'top':
      return 3;
  }
}

const round2 = (n: number) => Math.round(n * 100) / 100;

class UnionFind {
  private parent = new Map<string, string>();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let cur = x;
    while (this.parent.get(cur) !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

interface ResolvedWireEnd {
  component: CanvasComponent;
  spec: ComponentSpec;
  pinId: string;
  pos: Point;
  escape: Point;
  escapeSide: PinSide;
}

interface ResolvedWire {
  wire: Wire;
  start: ResolvedWireEnd;
  end: ResolvedWireEnd;
  netId: string;
  netIndex: number;
  electricalNetIndex: number;
}

function resolveEnd(
  componentsById: Map<string, { component: CanvasComponent; spec: ComponentSpec }>,
  componentId: string,
  pinId: string
): ResolvedWireEnd | null {
  const entry = componentsById.get(componentId);
  if (!entry) return null;
  const pos = getPinWorldPosition(entry.component, entry.spec, pinId);
  const escape = getPinEscapePoint(entry.component, entry.spec, pinId, PIN_ESCAPE);
  const escapeSide = getPinEscapeSide(entry.component, entry.spec, pinId);
  if (!pos || !escape || !escapeSide) return null;
  return { component: entry.component, spec: entry.spec, pinId, pos, escape, escapeSide };
}

/**
 * Simplify an orthogonal polyline: drop duplicate points and collinear
 * intermediate points, but NEVER drop an out-and-back fold.
 */
export function simplifyPolyline(points: Point[]): Point[] {
  const deduped: Point[] = [];
  for (const p of points) {
    const last = deduped[deduped.length - 1];
    if (!last || Math.abs(last.x - p.x) > 1e-6 || Math.abs(last.y - p.y) > 1e-6) {
      deduped.push({ x: p.x, y: p.y });
    }
  }
  const out: Point[] = [];
  for (const cur of deduped) {
    while (out.length >= 2) {
      const prev = out[out.length - 2];
      const mid = out[out.length - 1];
      const sameH = Math.abs(prev.y - mid.y) < 1e-6 && Math.abs(mid.y - cur.y) < 1e-6;
      const sameV = Math.abs(prev.x - mid.x) < 1e-6 && Math.abs(mid.x - cur.x) < 1e-6;
      if (!sameH && !sameV) break;
      const dot = (mid.x - prev.x) * (cur.x - mid.x) + (mid.y - prev.y) * (cur.y - mid.y);
      if (dot <= 0) break; // fold or reversal: keep the point
      out.pop();
    }
    out.push(cur);
  }
  return out;
}

function pointsToSegments(points: Point[]): Segment[] {
  const segments: Segment[] = [];
  for (let i = 1; i < points.length; i++) {
    segments.push({ x1: points[i - 1].x, y1: points[i - 1].y, x2: points[i].x, y2: points[i].y });
  }
  return segments;
}

class MinHeap {
  private items: Array<{ f: number; state: number }> = [];
  push(f: number, state: number) {
    const items = this.items;
    items.push({ f, state });
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent].f <= items[i].f) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }
  pop(): { f: number; state: number } | undefined {
    const items = this.items;
    if (items.length === 0) return undefined;
    const top = items[0];
    const last = items.pop()!;
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < items.length && items[l].f < items[smallest].f) smallest = l;
        if (r < items.length && items[r].f < items[smallest].f) smallest = r;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
  get size() {
    return this.items.length;
  }
}

/**
 * Route every wire on a coordinate-compressed lattice using A* with bend,
 * crossing and overlap penalties. Component bodies are obstacles; each pin
 * gets a reserved escape stub so wires leave/enter perpendicular to the body.
 */
export function routeWires(components: CanvasComponent[], connections: Wire[]): RoutingResult {
  const warnings: string[] = [];
  const componentsById = new Map<string, { component: CanvasComponent; spec: ComponentSpec; fullType: string }>();
  for (const component of components) {
    const resolved = getSpecForComponent(component);
    if (resolved) componentsById.set(component.instanceId, { component, spec: resolved.spec, fullType: resolved.fullType });
  }

  // --- Resolve wires & nets -------------------------------------------------
  const resolvedWires: ResolvedWire[] = [];
  for (const wire of connections) {
    const start = resolveEnd(componentsById, wire.startComponentId, wire.startPinId);
    const end = resolveEnd(componentsById, wire.endComponentId, wire.endPinId);
    if (!start || !end) {
      warnings.push(
        `Wire ${wire.id} references a missing component or pin (${wire.startComponentId}:${wire.startPinId} → ${wire.endComponentId}:${wire.endPinId}); not routed.`
      );
      continue;
    }
    resolvedWires.push({ wire, start, end, netId: '', netIndex: -1, electricalNetIndex: -1 });
  }

  const uf = new UnionFind();
  // Electrically equivalent ground pins on the same component (e.g. Arduino
  // GND / GND_1 / GND_2) belong to one net so wires can merge into one trunk.
  for (const { component, spec } of componentsById.values()) {
    const groundPins = Object.values(spec.pinDefs ?? {})
      .filter((pin) => pin.type === 'ground')
      .map((pin) => `${component.instanceId}::${pin.id}`);
    for (let i = 1; i < groundPins.length; i++) uf.union(groundPins[0], groundPins[i]);
  }
  for (const rw of resolvedWires) {
    const a = `${rw.wire.startComponentId}::${rw.wire.startPinId}`;
    const b = `${rw.wire.endComponentId}::${rw.wire.endPinId}`;
    uf.union(a, b);
  }
  const netRoots = new Map<string, number>();
  let wireLaneIndex = 0;
  for (const rw of resolvedWires) {
    const root = uf.find(`${rw.wire.startComponentId}::${rw.wire.startPinId}`);
    if (!netRoots.has(root)) netRoots.set(root, netRoots.size);
    // Every wire gets its own routing lane: wires never merge or tee into each
    // other, they only meet at component pins.
    rw.netIndex = wireLaneIndex++;
    rw.electricalNetIndex = netRoots.get(root)!;
    rw.netId = root;
  }

  if (resolvedWires.length === 0) {
    return { wires: [], byWireId: {}, junctions: [], warnings };
  }

  // --- Obstacles ------------------------------------------------------------
  const obstacles: Array<{ componentId: string; rect: BodyRect }> = [];
  for (const { component, spec, fullType } of componentsById.values()) {
    let body = getBodyWorldRect(component, spec);
    obstacles.push({
      componentId: component.instanceId,
      rect: inflateRect(body, ROUTE_CLEARANCE),
    });
    // 9V battery: keep wires from passing between the two top snap posts so
    // the return never looks like it touches the + terminal.
    if (fullType === 'power/battery_9v') {
      const pos = getPinWorldPosition(component, spec, 'positive');
      const neg = getPinWorldPosition(component, spec, 'negative');
      if (pos && neg) {
        const midX = (pos.x + neg.x) / 2;
        const topY = Math.min(pos.y, neg.y);
        obstacles.push({
          componentId: `${component.instanceId}:posts`,
          rect: inflateRect(
            { minX: midX - 4, minY: topY - 6, maxX: midX + 4, maxY: topY + 6 },
            ROUTE_CLEARANCE
          ),
        });
      }
    }
  }

  // --- Lattice coordinates --------------------------------------------------
  const xSet = new Set<number>();
  const ySet = new Set<number>();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const expandBounds = (p: Point) => {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  };

  for (const { rect } of obstacles) {
    xSet.add(round2(rect.minX));
    xSet.add(round2(rect.maxX));
    ySet.add(round2(rect.minY));
    ySet.add(round2(rect.maxY));
    expandBounds({ x: rect.minX, y: rect.minY });
    expandBounds({ x: rect.maxX, y: rect.maxY });
  }

  interface PinSlot {
    componentId: string;
    pinId: string;
    pos: Point;
    escape: Point;
    netIndex: number;
  }
  const pinSlots: PinSlot[] = [];
  for (const { component, spec } of componentsById.values()) {
    for (const pin of Object.values(spec.pinDefs ?? {})) {
      const pos = getPinWorldPosition(component, spec, pin.id);
      const escape = getPinEscapePoint(component, spec, pin.id, PIN_ESCAPE);
      if (!pos || !escape) continue;
      const key = `${component.instanceId}::${pin.id}`;
      let netIndex = -1;
      const wire = resolvedWires.find(
        (rw) =>
          (rw.wire.startComponentId === component.instanceId && rw.wire.startPinId === pin.id) ||
          (rw.wire.endComponentId === component.instanceId && rw.wire.endPinId === pin.id)
      );
      if (wire) netIndex = wire.electricalNetIndex;
      pinSlots.push({
        componentId: component.instanceId,
        pinId: pin.id,
        pos: { x: round2(pos.x), y: round2(pos.y) },
        escape: { x: round2(escape.x), y: round2(escape.y) },
        netIndex,
      });
      xSet.add(round2(pos.x));
      xSet.add(round2(escape.x));
      ySet.add(round2(pos.y));
      ySet.add(round2(escape.y));
      expandBounds(pos);
      expandBounds(escape);
    }
  }

  const MARGIN = 120;
  minX -= MARGIN;
  maxX += MARGIN;
  minY -= MARGIN;
  maxY += MARGIN;
  const gridStartX = Math.floor(minX / ROUTING_GRID) * ROUTING_GRID;
  const gridEndX = Math.ceil(maxX / ROUTING_GRID) * ROUTING_GRID;
  const gridStartY = Math.floor(minY / ROUTING_GRID) * ROUTING_GRID;
  const gridEndY = Math.ceil(maxY / ROUTING_GRID) * ROUTING_GRID;
  for (let x = gridStartX; x <= gridEndX; x += ROUTING_GRID) xSet.add(round2(x));
  for (let y = gridStartY; y <= gridEndY; y += ROUTING_GRID) ySet.add(round2(y));

  const xs = Array.from(xSet).sort((a, b) => a - b);
  const ys = Array.from(ySet).sort((a, b) => a - b);
  const nx = xs.length;
  const ny = ys.length;
  const nodeCount = nx * ny;
  const xIndex = new Map<number, number>();
  const yIndex = new Map<number, number>();
  xs.forEach((x, i) => xIndex.set(x, i));
  ys.forEach((y, i) => yIndex.set(y, i));
  const nodeId = (ix: number, iy: number) => iy * nx + ix;

  // --- Static obstacles (nodes strictly inside inflated component bodies) ---
  const blockedStatic = new Uint8Array(nodeCount);
  for (let iy = 0; iy < ny; iy++) {
    const y = ys[iy];
    for (let ix = 0; ix < nx; ix++) {
      const x = xs[ix];
      for (const { rect } of obstacles) {
        if (x > rect.minX + 1e-6 && x < rect.maxX - 1e-6 && y > rect.minY + 1e-6 && y < rect.maxY - 1e-6) {
          blockedStatic[nodeId(ix, iy)] = 1;
          break;
        }
      }
    }
  }

  // --- Reserved pin/stub nodes ---------------------------------------------
  // nodeId -> netIndex (-1 = unconnected pin, blocked for every net)
  const nodeReserved = new Map<number, number>();
  for (const slot of pinSlots) {
    const pIdx = xIndex.get(slot.pos.x);
    const pIy = yIndex.get(slot.pos.y);
    const eIdx = xIndex.get(slot.escape.x);
    const eIy = yIndex.get(slot.escape.y);
    if (pIdx === undefined || pIy === undefined || eIdx === undefined || eIy === undefined) continue;
    const reserve = (id: number) => {
      const existing = nodeReserved.get(id);
      if (existing === undefined) nodeReserved.set(id, slot.netIndex);
      else if (existing !== slot.netIndex) nodeReserved.set(id, -2); // conflicting pins
    };
    if (pIdx === eIdx) {
      const lo = Math.min(pIy, eIy);
      const hi = Math.max(pIy, eIy);
      for (let iy = lo; iy <= hi; iy++) reserve(nodeId(pIdx, iy));
    } else if (pIy === eIy) {
      const lo = Math.min(pIdx, eIdx);
      const hi = Math.max(pIdx, eIdx);
      for (let ix = lo; ix <= hi; ix++) reserve(nodeId(ix, pIy));
    } else {
      reserve(nodeId(pIdx, pIy));
      reserve(nodeId(eIdx, eIy));
    }
    // Also reserve the visible pin lead running inward from the pin toward the
    // component body, so other nets never cross a resistor/LED/battery lead.
    const inX = round2(slot.pos.x * 2 - slot.escape.x);
    const inY = round2(slot.pos.y * 2 - slot.escape.y);
    const iIdx = xIndex.get(inX);
    const iIy = yIndex.get(inY);
    if (iIdx !== undefined && iIy !== undefined) {
      if (pIdx === iIdx) {
        const lo = Math.min(pIy, iIy);
        const hi = Math.max(pIy, iIy);
        for (let iy = lo; iy <= hi; iy++) reserve(nodeId(pIdx, iy));
      } else if (pIy === iIy) {
        const lo = Math.min(pIdx, iIdx);
        const hi = Math.max(pIdx, iIdx);
        for (let ix = lo; ix <= hi; ix++) reserve(nodeId(ix, pIy));
      }
    }
  }

  // --- Node usage (which nets use which lattice edges at each node) ---------
  const nodeUsage = new Map<number, Map<number, number>>();

  const recordPathUsage = (pathNodes: number[], netIndex: number) => {
    for (let i = 1; i < pathNodes.length; i++) {
      const u = pathNodes[i - 1];
      const v = pathNodes[i];
      const ux = u % nx;
      const uy = Math.floor(u / nx);
      const vx = v % nx;
      const vy = Math.floor(v / nx);
      let dir = -1;
      if (vx === ux + 1) dir = 0;
      else if (vy === uy + 1) dir = 1;
      else if (vx === ux - 1) dir = 2;
      else if (vy === uy - 1) dir = 3;
      if (dir < 0) continue;
      const apply = (node: number, bit: number) => {
        let map = nodeUsage.get(node);
        if (!map) {
          map = new Map();
          nodeUsage.set(node, map);
        }
        map.set(netIndex, (map.get(netIndex) ?? 0) | (1 << bit));
      };
      apply(u, dir);
      apply(v, dir ^ 2);
    }
  };

  const penaltyAtNode = (node: number, dirIn: number, netIndex: number): number => {
    const usage = nodeUsage.get(node);
    if (!usage) return 0;
    const ourAxis = dirIn % 2 === 0 ? HORIZONTAL_MASK : VERTICAL_MASK;
    const ourEdgeBit = 1 << (dirIn ^ 2);
    let penalty = 0;
    for (const [otherNet, mask] of usage) {
      if (otherNet === netIndex) continue;
      if ((mask & ourEdgeBit) !== 0) {
        // Same physical edge used by another wire: never share a wire run
        penalty += OVERLAP_PENALTY;
      } else if ((mask & ourAxis) !== 0) {
        // Opposite edge on the same line (wires meeting at a pin): allowed
        penalty += 60;
      } else {
        penalty += CROSS_PENALTY;
      }
    }
    return penalty;
  };

  // --- Route order: power/ground first, then shortest span -------------------
  const wirePriority = (rw: ResolvedWire) => {
    const span =
      Math.abs(rw.start.pos.x - rw.end.pos.x) + Math.abs(rw.start.pos.y - rw.end.pos.y);
    return { span, id: rw.wire.id };
  };
  const ordered = [...resolvedWires].sort((a, b) => {
    const pa = wirePriority(a);
    const pb = wirePriority(b);
    if (pa.span !== pb.span) return pa.span - pb.span;
    return pa.id < pb.id ? -1 : pa.id > pb.id ? 1 : 0;
  });

  const stateCount = nodeCount * 4;
  const gScore = new Float64Array(stateCount);
  gScore.fill(Infinity);
  const cameFrom = new Int32Array(stateCount);
  cameFrom.fill(-1);
  const closed = new Uint8Array(stateCount);
  const visitedStates: number[] = [];

  const astar = (
    startNode: number,
    outwardDir: number,
    goalNode: number,
    forbiddenGoalDir: number
  ): number[] | null => {
    for (const s of visitedStates) {
      gScore[s] = Infinity;
      cameFrom[s] = -1;
      closed[s] = 0;
    }
    visitedStates.length = 0;

    const goalIx = goalNode % nx;
    const goalIy = Math.floor(goalNode / nx);
    const goalX = xs[goalIx];
    const goalY = ys[goalIy];
    const heuristic = (node: number) => {
      const ix = node % nx;
      const iy = Math.floor(node / nx);
      return Math.abs(xs[ix] - goalX) + Math.abs(ys[iy] - goalY);
    };

    const heap = new MinHeap();
    // Seed the search from the start pin in every direction except straight
    // into the component body (preferring the natural outward exit). This lets
    // several wires leave/enter the same pin in different directions without
    // sharing an escape stub or teeing into each other.
    const intoBodyDir = outwardDir ^ 2;
    const sIx = startNode % nx;
    const sIy = Math.floor(startNode / nx);
    for (let nd = 0; nd < 4; nd++) {
      if (nd === intoBodyDir) continue;
      const jx = sIx + DIR_DX[nd];
      const jy = sIy + DIR_DY[nd];
      if (jx < 0 || jx >= nx || jy < 0 || jy >= ny) continue;
      const nextNode = nodeId(jx, jy);
      if (nextNode !== goalNode && blockedStatic[nextNode]) continue;
      const reserved = nodeReserved.get(nextNode);
      if (reserved !== undefined && reserved !== electricalNetForCurrentRoute) continue;
      const edgeLen = nd === 0 || nd === 2 ? Math.abs(xs[jx] - xs[sIx]) : Math.abs(ys[jy] - ys[sIy]);
      let cost = edgeLen + (nd === outwardDir ? 0 : BEND_PENALTY);
      cost += penaltyAtNode(nextNode, nd, netIndexForCurrentRoute);
      if (groundMinYForCurrentRoute !== null && ys[jy] < groundMinYForCurrentRoute - 1) {
        cost += GROUND_ABOVE_PENALTY;
      }
      const state = nextNode * 4 + nd;
      if (cost < gScore[state]) {
        gScore[state] = cost;
        cameFrom[state] = -1;
        visitedStates.push(state);
        heap.push(cost + heuristic(nextNode), state);
      }
    }

    let foundState = -1;
    let iterations = 0;
    const MAX_ITERATIONS = nodeCount * 8;

    while (heap.size > 0) {
      const top = heap.pop()!;
      const state = top.state;
      if (closed[state]) continue;
      closed[state] = 1;
      const node = Math.floor(state / 4);
      const dir = state % 4;
      // Never arrive at the goal escape node from the pin/body side (that is
      // the out-and-back fold). Perpendicular approaches are fine (e.g. a
      // shunt wire tapping into the row before turning into its top pin).
      if (node === goalNode && dir !== forbiddenGoalDir) {
        foundState = state;
        break;
      }
      if (++iterations > MAX_ITERATIONS) break;

      const ix = node % nx;
      const iy = Math.floor(node / nx);
      for (let nd = 0; nd < 4; nd++) {
        // Forbid 180-degree reversals
        if (nd === (dir ^ 2)) continue;
        const jx = ix + DIR_DX[nd];
        const jy = iy + DIR_DY[nd];
        if (jx < 0 || jx >= nx || jy < 0 || jy >= ny) continue;
        const nextNode = nodeId(jx, jy);
        if (nextNode !== goalNode && blockedStatic[nextNode]) continue;
        const reserved = nodeReserved.get(nextNode);
        if (reserved !== undefined && reserved !== electricalNetForCurrentRoute) continue;
        // Do not pass through other nets' reserved cells
        let edgeLen: number;
        if (nd === 0 || nd === 2) edgeLen = Math.abs(xs[jx] - xs[ix]);
        else edgeLen = Math.abs(ys[jy] - ys[iy]);
        let cost = edgeLen;
        if (nd !== dir) cost += BEND_PENALTY;
        cost += penaltyAtNode(nextNode, nd, netIndexForCurrentRoute);
        // Ground-at-bottom convention: strongly discourage ground returns from
        // looping above the highest point of the wire (over board/components).
        if (groundMinYForCurrentRoute !== null && ys[jy] < groundMinYForCurrentRoute - 1) {
          cost += GROUND_ABOVE_PENALTY;
        }
        const nextState = nextNode * 4 + nd;
        const tentative = gScore[state] + cost;
        if (tentative < gScore[nextState]) {
          if (gScore[nextState] === Infinity) visitedStates.push(nextState);
          gScore[nextState] = tentative;
          cameFrom[nextState] = state;
          heap.push(tentative + heuristic(nextNode), nextState);
        }
      }
    }

    if (foundState < 0) return null;
    const nodes: number[] = [];
    let cur = foundState;
    while (cur >= 0) {
      nodes.push(Math.floor(cur / 4));
      const prev = cameFrom[cur];
      if (prev === -1) break;
      cur = prev;
    }
    nodes.reverse();
    if (nodes.length === 0 || nodes[0] !== startNode) nodes.unshift(startNode);
    return nodes;
  };

  // netIndexForCurrentRoute / groundMinYForCurrentRoute are read inside astar
  let netIndexForCurrentRoute = -1;
  let electricalNetForCurrentRoute = -1;
  let groundMinYForCurrentRoute: number | null = null;

  // --- Route every wire ------------------------------------------------------
  const routedByWire = new Map<string, RoutedWire>();

  for (const rw of ordered) {
    netIndexForCurrentRoute = rw.netIndex;
    electricalNetForCurrentRoute = rw.electricalNetIndex;
    const isGroundWire =
      rw.start.spec.pinDefs?.[rw.start.pinId]?.type === 'ground' ||
      rw.end.spec.pinDefs?.[rw.end.pinId]?.type === 'ground';
    groundMinYForCurrentRoute = isGroundWire
      ? Math.min(rw.start.pos.y, rw.end.pos.y)
      : null;
    // Route pin-to-pin directly (no shared escape stubs).
    const startIdx = xIndex.get(round2(rw.start.pos.x));
    const startIy = yIndex.get(round2(rw.start.pos.y));
    const goalIdx = xIndex.get(round2(rw.end.pos.x));
    const goalIy = yIndex.get(round2(rw.end.pos.y));

    let points: Point[] | null = null;
    let pathNodes: number[] | null = null;

    // Straight pin-to-pin fast path (e.g. a pull-down resistor placed directly
    // beneath a switch pin): if the two pins are axis-aligned and the segment
    // is clear of component bodies, draw one direct wire with no detour.
    const tryDirectSegment = (): Point[] | null => {
      const a = rw.start.pos;
      const b = rw.end.pos;
      const sameX = Math.abs(a.x - b.x) < 1e-6;
      const sameY = Math.abs(a.y - b.y) < 1e-6;
      if (!sameX && !sameY) return null;
      for (const { rect } of obstacles) {
        if (sameX) {
          if (a.x > rect.minX + 1e-6 && a.x < rect.maxX - 1e-6) {
            const lo = Math.min(a.y, b.y);
            const hi = Math.max(a.y, b.y);
            if (hi > rect.minY + 1e-6 && lo < rect.maxY - 1e-6) return null;
          }
        } else if (a.y > rect.minY + 1e-6 && a.y < rect.maxY - 1e-6) {
          const lo = Math.min(a.x, b.x);
          const hi = Math.max(a.x, b.x);
          if (hi > rect.minX + 1e-6 && lo < rect.maxX - 1e-6) return null;
        }
      }
      // Do not cross or overlap an already-routed wire with a direct segment
      const crossesExisting = (x1: number, y1: number, x2: number, y2: number): boolean => {
        const directH = Math.abs(y1 - y2) < 1e-6;
        for (const existing of routedByWire.values()) {
          for (const seg of existing.segments) {
            const segH = Math.abs(seg.y1 - seg.y2) < 1e-6;
            const segV = Math.abs(seg.x1 - seg.x2) < 1e-6;
            if (directH && segV) {
              const dxLo = Math.min(x1, x2);
              const dxHi = Math.max(x1, x2);
              const syLo = Math.min(seg.y1, seg.y2);
              const syHi = Math.max(seg.y1, seg.y2);
              if (seg.x1 >= dxLo - 1e-6 && seg.x1 <= dxHi + 1e-6 && y1 >= syLo - 1e-6 && y1 <= syHi + 1e-6) {
                // allow meeting at a shared endpoint only
                const atEnd = (Math.abs(seg.x1 - x1) < 1e-6 || Math.abs(seg.x1 - x2) < 1e-6) &&
                  (Math.abs(y1 - syLo) < 1e-6 || Math.abs(y1 - syHi) < 1e-6);
                if (!atEnd) return true;
              }
            } else if (!directH && segH) {
              const dyLo = Math.min(y1, y2);
              const dyHi = Math.max(y1, y2);
              const sxLo = Math.min(seg.x1, seg.x2);
              const sxHi = Math.max(seg.x1, seg.x2);
              if (seg.y1 >= dyLo - 1e-6 && seg.y1 <= dyHi + 1e-6 && x1 >= sxLo - 1e-6 && x1 <= sxHi + 1e-6) {
                const atEnd = (Math.abs(seg.y1 - y1) < 1e-6 || Math.abs(seg.y1 - y2) < 1e-6) &&
                  (Math.abs(x1 - sxLo) < 1e-6 || Math.abs(x1 - sxHi) < 1e-6);
                if (!atEnd) return true;
              }
            } else if (directH && segH && Math.abs(y1 - seg.y1) < 1e-6) {
              const overlap = Math.min(Math.max(x1, x2), Math.max(seg.x1, seg.x2)) -
                Math.max(Math.min(x1, x2), Math.min(seg.x1, seg.x2));
              if (overlap > 0.5) return true;
            } else if (!directH && segV && Math.abs(x1 - seg.x1) < 1e-6) {
              const overlap = Math.min(Math.max(y1, y2), Math.max(seg.y1, seg.y2)) -
                Math.max(Math.min(y1, y2), Math.min(seg.y1, seg.y2));
              if (overlap > 0.5) return true;
            }
          }
        }
        return false;
      };
      if (crossesExisting(a.x, a.y, b.x, b.y)) return null;
      return [{ ...a }, { ...b }];
    };

    const directPoints = tryDirectSegment();
    if (directPoints) {
      points = directPoints;
      // Register the direct wire's lattice occupancy so later wires see it.
      const sIx = xIndex.get(round2(rw.start.pos.x));
      const sIy = yIndex.get(round2(rw.start.pos.y));
      const eIx = xIndex.get(round2(rw.end.pos.x));
      const eIy = yIndex.get(round2(rw.end.pos.y));
      if (sIx !== undefined && sIy !== undefined && eIx !== undefined && eIy !== undefined) {
        const directNodes: number[] = [];
        if (sIx === eIx) {
          const lo = Math.min(sIy, eIy);
          const hi = Math.max(sIy, eIy);
          for (let iy = lo; iy <= hi; iy++) directNodes.push(nodeId(sIx, iy));
        } else if (sIy === eIy) {
          const lo = Math.min(sIx, eIx);
          const hi = Math.max(sIx, eIx);
          for (let ix = lo; ix <= hi; ix++) directNodes.push(nodeId(ix, sIy));
        }
        if (directNodes.length >= 2) pathNodes = directNodes;
      }
    } else if (startIdx !== undefined && startIy !== undefined && goalIdx !== undefined && goalIy !== undefined) {
      const startNode = nodeId(startIdx, startIy);
      const goalNode = nodeId(goalIdx, goalIy);
      const startDir = sideToDir(rw.start.escapeSide);
      const forbiddenGoalDir = sideToDir(rw.end.escapeSide);
      pathNodes = astar(startNode, startDir, goalNode, forbiddenGoalDir);
      if (pathNodes) {
        const latticePoints: Point[] = pathNodes.map((id) => ({
          x: xs[id % nx],
          y: ys[Math.floor(id / nx)],
        }));
        points = [rw.start.pos, ...latticePoints, rw.end.pos];
      }
    }

    if (!points) {
      warnings.push(
        `Could not find an obstacle-free route for wire ${rw.wire.id}; using fallback path.`
      );
      points = [
        rw.start.pos,
        rw.start.escape,
        { x: rw.start.escape.x, y: rw.end.escape.y },
        rw.end.escape,
        rw.end.pos,
      ];
      pathNodes = null;
    } else if (pathNodes) {
      recordPathUsage(pathNodes, rw.netIndex);
    }

    const simplified = simplifyPolyline(points);
    routedByWire.set(rw.wire.id, {
      wireId: rw.wire.id,
      netId: rw.netId,
      points: simplified,
      segments: pointsToSegments(simplified),
      hops: [],
      pathD: '',
    });
  }

  // --- Crossing detection, hop insertion & path strings ----------------------
  const routedList = Array.from(routedByWire.values());
  detectHops(routedList);
  for (const wire of routedList) {
    wire.pathD = buildWirePathD(wire.points, wire.hops, WIRE_CORNER_RADIUS);
  }

  const colorByWire = new Map(connections.map((c) => [c.id, c.color]));
  const junctions = detectJunctions(routedList, colorByWire);

  // Keep output in the original connection order
  const wires: RoutedWire[] = [];
  const byWireId: Record<string, RoutedWire> = {};
  for (const wire of connections) {
    const routed = routedByWire.get(wire.id);
    if (routed) {
      wires.push(routed);
      byWireId[wire.id] = routed;
    }
  }

  return { wires, byWireId, junctions, warnings };
}

function pointStrictlyOnSegment(p: Point, seg: Segment, eps = 1e-6): boolean {
  const horizontal = Math.abs(seg.y1 - seg.y2) < eps;
  const vertical = Math.abs(seg.x1 - seg.x2) < eps;
  if (horizontal && Math.abs(p.y - seg.y1) < eps) {
    const min = Math.min(seg.x1, seg.x2);
    const max = Math.max(seg.x1, seg.x2);
    return p.x > min + eps && p.x < max - eps;
  }
  if (vertical && Math.abs(p.x - seg.x1) < eps) {
    const min = Math.min(seg.y1, seg.y2);
    const max = Math.max(seg.y1, seg.y2);
    return p.y > min + eps && p.y < max - eps;
  }
  return false;
}

/**
 * Detect same-net T-junctions: a wire endpoint (or bend) lying strictly on the
 * interior of another wire's segment, or 3+ same-net wire endpoints meeting at
 * one point. Different-net crossings never produce junctions.
 */
export function detectJunctions(
  routed: RoutedWire[],
  colorByWire?: Map<string, string>
): Junction[] {
  const byNet = new Map<string, RoutedWire[]>();
  for (const w of routed) {
    if (!byNet.has(w.netId)) byNet.set(w.netId, []);
    byNet.get(w.netId)!.push(w);
  }
  const result: Junction[] = [];
  const seen = new Set<string>();

  for (const [netId, wires] of byNet) {
    if (wires.length < 2) continue;
    const color = colorByWire?.get(wires[0].wireId) ?? '#000000';
    const add = (x: number, y: number, wireIds: string[]) => {
      const key = `${netId}@${Math.round(x * 10)},${Math.round(y * 10)}`;
      if (seen.has(key)) return;
      seen.add(key);
      result.push({ x: round2(x), y: round2(y), netId, color, wireIds: Array.from(new Set(wireIds)) });
    };

    for (const a of wires) {
      for (const b of wires) {
        if (a.wireId === b.wireId) continue;
        for (const seg of a.segments) {
          for (const p of b.points) {
            if (pointStrictlyOnSegment(p, seg)) {
              add(p.x, p.y, [a.wireId, b.wireId]);
            }
          }
        }
      }
    }

    // NOTE: multiple wires meeting at the same component pin are pin-to-wire
    // connections, not wire-to-wire junctions — they never get a junction dot.
  }

  return result;
}

/**
 * Detect perpendicular crossings between different nets and attach hop
 * metadata to the vertical wire at each crossing. Same-net intersections and
 * endpoint touches are ignored.
 */
export function detectHops(routed: RoutedWire[]): void {
  interface Candidate {
    hopWire: RoutedWire;
    otherWire: RoutedWire;
    x: number;
    y: number;
    vMin: number;
    vMax: number;
  }
  const candidates: Candidate[] = [];

  for (let i = 0; i < routed.length; i++) {
    for (let j = i + 1; j < routed.length; j++) {
      const a = routed[i];
      const b = routed[j];
      if (a.netId === b.netId) continue;
      for (const sa of a.segments) {
        for (const sb of b.segments) {
          const aHoriz = Math.abs(sa.y1 - sa.y2) < 1e-6;
          const aVert = Math.abs(sa.x1 - sa.x2) < 1e-6;
          const bHoriz = Math.abs(sb.y1 - sb.y2) < 1e-6;
          const bVert = Math.abs(sb.x1 - sb.x2) < 1e-6;
          if (!((aHoriz && bVert) || (aVert && bHoriz))) continue;
          const h = aHoriz ? sa : sb;
          const v = aVert ? sa : sb;
          const hWire = aHoriz ? a : b;
          const vWire = aVert ? a : b;
          const x = v.x1;
          const y = h.y1;
          const hMin = Math.min(h.x1, h.x2);
          const hMax = Math.max(h.x1, h.x2);
          const vMin = Math.min(v.y1, v.y2);
          const vMax = Math.max(v.y1, v.y2);
          const eps = 0.5;
          if (!(x > hMin + eps && x < hMax - eps && y > vMin + eps && y < vMax - eps)) continue;

          // The vertical wire hops over the horizontal wire.
          candidates.push({
            hopWire: vWire,
            otherWire: hWire,
            x: round2(x),
            y: round2(y),
            vMin,
            vMax,
          });
        }
      }
    }
  }

  // Assign radii so hops that are close together on the same wire shrink
  // instead of overlapping (and every crossing still gets a visible hop).
  const byWire = new Map<RoutedWire, Candidate[]>();
  for (const cand of candidates) {
    if (!byWire.has(cand.hopWire)) byWire.set(cand.hopWire, []);
    byWire.get(cand.hopWire)!.push(cand);
  }
  for (const [hopWire, list] of byWire) {
    // Deduplicate crossings at the exact same point on this wire
    const unique: Candidate[] = [];
    for (const cand of list) {
      if (!unique.some((u) => Math.abs(u.x - cand.x) < 0.01 && Math.abs(u.y - cand.y) < 0.01)) {
        unique.push(cand);
      }
    }
    for (const cand of unique) {
      let radius = Math.min(HOP_RADIUS, cand.y - cand.vMin - 1, cand.vMax - cand.y - 1);
      for (const other of unique) {
        if (other === cand) continue;
        const distance = Math.hypot(other.x - cand.x, other.y - cand.y);
        if (distance < 2 * HOP_RADIUS + 4) {
          radius = Math.min(radius, distance / 2 - 0.5);
        }
      }
      if (radius < 2) continue;
      hopWire.hops.push({
        x: cand.x,
        y: cand.y,
        orientation: 'v',
        radius: round2(radius),
        overWireId: cand.otherWire.wireId,
      });
    }
  }
}

/** Build an SVG path string, replacing each hop with a semicircular arc. */
export function buildWirePathD(points: Point[], hops: Hop[], cornerRadius = 0): string {
  if (points.length === 0) return '';
  const cmds: string[] = [`M ${round2(points[0].x)} ${round2(points[0].y)}`];

  const hopsOnSegment = (from: Point, to: Point): Hop[] => {
    const horizontal = Math.abs(from.y - to.y) < 1e-6;
    return hops
      .filter((hop) => {
        if (hop.orientation === 'h') {
          return (
            horizontal &&
            Math.abs(hop.y - from.y) < 1e-6 &&
            hop.x > Math.min(from.x, to.x) &&
            hop.x < Math.max(from.x, to.x)
          );
        }
        return (
          !horizontal &&
          Math.abs(hop.x - from.x) < 1e-6 &&
          hop.y > Math.min(from.y, to.y) &&
          hop.y < Math.max(from.y, to.y)
        );
      })
      .sort((h1, h2) => {
        const d1 = Math.abs(h1.x - from.x) + Math.abs(h1.y - from.y);
        const d2 = Math.abs(h2.x - from.x) + Math.abs(h2.y - from.y);
        return d1 - d2;
      });
  };

  const distFrom = (from: Point, p: Point) => Math.abs(p.x - from.x) + Math.abs(p.y - from.y);

  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);
    const segLen = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);

    // Rounded corner at `to` when another segment follows and the direction turns
    let corner: { vertex: Point; before: Point; after: Point } | null = null;
    if (cornerRadius > 0 && i < points.length - 1) {
      const next = points[i + 1];
      const inH = Math.abs(from.y - to.y) < 1e-6;
      const outH = Math.abs(next.y - to.y) < 1e-6;
      if (inH !== outH) {
        const outLen = Math.abs(next.x - to.x) + Math.abs(next.y - to.y);
        let r = Math.min(cornerRadius, segLen / 2, outLen / 2);
        // Keep hop arcs clear of the rounded corner on both adjoining segments
        for (const hop of hopsOnSegment(from, to)) {
          r = Math.min(r, segLen - distFrom(from, hop) - hop.radius - 1);
        }
        for (const hop of hopsOnSegment(to, next)) {
          r = Math.min(r, distFrom(to, hop) - hop.radius - 1);
        }
        if (r >= 1) {
          const ndx = Math.sign(next.x - to.x);
          const ndy = Math.sign(next.y - to.y);
          corner = {
            vertex: to,
            before: { x: to.x - dx * r, y: to.y - dy * r },
            after: { x: to.x + ndx * r, y: to.y + ndy * r },
          };
        }
      }
    }

    const segEnd = corner ? corner.before : to;
    const endDist = distFrom(from, segEnd);
    const segHops = hopsOnSegment(from, to).filter((hop) => distFrom(from, hop) < endDist - 0.01);

    for (const hop of segHops) {
      const r = hop.radius;
      const before = { x: hop.x - dx * r, y: hop.y - dy * r };
      const after = { x: hop.x + dx * r, y: hop.y + dy * r };
      cmds.push(`L ${round2(before.x)} ${round2(before.y)}`);
      cmds.push(`A ${r} ${r} 0 0 1 ${round2(after.x)} ${round2(after.y)}`);
    }
    cmds.push(`L ${round2(segEnd.x)} ${round2(segEnd.y)}`);

    if (corner) {
      cmds.push(`Q ${round2(corner.vertex.x)} ${round2(corner.vertex.y)} ${round2(corner.after.x)} ${round2(corner.after.y)}`);
    }
  }
  return cmds.join(' ');
}
