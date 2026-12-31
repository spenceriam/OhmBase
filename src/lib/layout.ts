import { componentLibrary } from '@/lib/component-library';
import { getPinType, getSpecByType, type ResolvedSpec } from '@/lib/pins/registry';
import { rotatePoint, rotateSide } from '@/lib/geometry/transform';
import type { CanvasComponent, ComponentSpec, PinElectricalType, Point, Wire } from '@/lib/types';
import type { NormalizedSchematic } from '@/lib/pins/validate';

/**
 * Human-like schematic placement.
 *
 * Rules implemented (from Fritzing/Tinkercad/Arduino reference study):
 *  - signal flow left -> right: anchor (Arduino/battery) on the left
 *  - series chains sit on the exact row of the board pin they connect to:
 *    board pin y == resistor pin1/pin2 y == LED anode/cathode y (0 bends)
 *  - components face their parent (button/LED/resistor rotated 180° when on the left)
 *  - the potentiometer is rotated so its three pins face the board pins
 *  - pull-down resistors hang vertically below the signal wire as a shunt
 *  - column gaps are compact (~60px pin-to-pin)
 *  - the finished composition is centred in the 1600x900 canvas
 */

const CANVAS_W = 1600;
const CANVAS_H = 900;
const CANVAS_MARGIN = 40;
const PIN_ESCAPE = 20;
const FIRST_GAP = 60;
const SERIES_GAP = 60;
const ROW_CLEARANCE = 16;
const SHUNT_STUB = 20;

type Side = 'left' | 'right';

interface Edge {
  otherId: string;
  ownPin: string;
  otherPin: string;
}

interface PlacementNode {
  id: string;
  resolved: ResolvedSpec;
  rotation: number;
  color?: string;
  value?: string;
  properties?: Record<string, any>;
  role: 'anchor' | 'series' | 'shunt' | 'isolated';
  side: Side;
  depth: number;
  parentId?: string;
  parentPin?: string;
  inputPin?: string;
  outputPin?: string;
  rowY: number;
  x: number;
  y: number;
  // shunt
  tapPinId?: string;
  returnPinId?: string;
  shuntKind?: 'pulldown' | 'pullup';
  shuntAnchorX?: number;
  shuntTapX?: number;
  shuntTapRowY?: number;
}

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

function pinOffset(spec: ComponentSpec, pinId: string | undefined, rotation: number): Point {
  if (!pinId) return { x: 0, y: 0 };
  const def = spec.pinDefs?.[pinId];
  if (!def) return { x: 0, y: 0 };
  return rotatePoint({ x: def.x, y: def.y }, { x: 0, y: 0 }, rotation);
}

function bodyRectLocal(spec: ComponentSpec, rotation: number) {
  const body = spec.body ?? {
    minX: -spec.width / 2,
    minY: -spec.height / 2,
    maxX: spec.width / 2,
    maxY: spec.height / 2,
  };
  const corners = [
    { x: body.minX, y: body.minY },
    { x: body.maxX, y: body.minY },
    { x: body.maxX, y: body.maxY },
    { x: body.minX, y: body.maxY },
  ].map((p) => rotatePoint(p, { x: 0, y: 0 }, rotation));
  return {
    minX: Math.min(...corners.map((c) => c.x)),
    minY: Math.min(...corners.map((c) => c.y)),
    maxX: Math.max(...corners.map((c) => c.x)),
    maxY: Math.max(...corners.map((c) => c.y)),
  };
}

function worldBodyRect(node: PlacementNode) {
  const local = bodyRectLocal(node.resolved.spec, node.rotation);
  return {
    minX: node.x + local.minX,
    minY: node.y + local.minY,
    maxX: node.x + local.maxX,
    maxY: node.y + local.maxY,
  };
}

function pinWorldX(node: PlacementNode, pinId: string): number {
  return node.x + pinOffset(node.resolved.spec, pinId, node.rotation).x;
}
function pinWorldY(node: PlacementNode, pinId: string): number {
  return node.y + pinOffset(node.resolved.spec, pinId, node.rotation).y;
}

function rectsOverlap(
  a: { minX: number; minY: number; maxX: number; maxY: number },
  b: { minX: number; minY: number; maxX: number; maxY: number },
  margin = 0
): boolean {
  return (
    a.minX < b.maxX + margin &&
    a.maxX > b.minX - margin &&
    a.minY < b.maxY + margin &&
    a.maxY > b.minY - margin
  );
}

function otherPin(spec: ComponentSpec, pinId: string): string | undefined {
  const ids = Object.keys(spec.pinDefs ?? {});
  return ids.find((id) => id !== pinId);
}

function isSeriesType(fullType: string): boolean {
  return (
    fullType === 'passive/resistor' ||
    fullType === 'output/led' ||
    fullType === 'input/button'
  );
}

/** Pick a rotation so the component's input pin faces the parent side. */
function orient(node: PlacementNode, inputPin: string | undefined, side: Side): number {
  const fullType = node.resolved.fullType;
  if (!inputPin) return 0;

  if (fullType === 'input/potentiometer') {
    // Pot pins are at the bottom (y+32): 270 rotates them to face right (for
    // a component placed on the left of the board), 90 faces left.
    return side === 'left' ? 270 : 90;
  }

  if (isSeriesType(fullType)) {
    const sideSign = side === 'right' ? 1 : -1;
    // Input pin must be on the side facing the parent:
    //   placed right of parent -> input pin offset x < 0
    //   placed left of parent -> input pin offset x > 0
    for (const rotation of [0, 180]) {
      const off = pinOffset(node.resolved.spec, inputPin, rotation);
      if (off.x * sideSign < 0) return rotation;
    }
  }
  return 0;
}

export function layoutSchematic(schematic: NormalizedSchematic): {
  components: CanvasComponent[];
  connections: Wire[];
} {
  const nodes = new Map<string, PlacementNode>();
  const order: string[] = [];

  for (const compData of schematic.components) {
    const resolved = getSpecByType(compData.type);
    if (!resolved) {
      console.error(`Component spec not found for type: ${compData.type}`);
      continue;
    }
    nodes.set(compData.id, {
      id: compData.id,
      resolved,
      rotation: 0,
      color: compData.properties?.color,
      value: compData.properties?.value,
      properties: compData.properties,
      role: 'series',
      side: 'right',
      depth: 1,
      rowY: 0,
      x: 0,
      y: 0,
    });
    order.push(compData.id);
  }

  if (nodes.size === 0) {
    return { components: [], connections: [] };
  }

  const validConnections = schematic.connections.filter(
    (c) => nodes.has(c.from.componentId) && nodes.has(c.to.componentId)
  );

  // --- Adjacency + nets ------------------------------------------------------
  const adjacency = new Map<string, Edge[]>();
  for (const id of nodes.keys()) adjacency.set(id, []);
  const uf = new UnionFind();
  for (const conn of validConnections) {
    adjacency.get(conn.from.componentId)!.push({
      otherId: conn.to.componentId,
      ownPin: conn.from.pin,
      otherPin: conn.to.pin,
    });
    adjacency.get(conn.to.componentId)!.push({
      otherId: conn.from.componentId,
      ownPin: conn.to.pin,
      otherPin: conn.from.pin,
    });
    uf.union(`${conn.from.componentId}::${conn.from.pin}`, `${conn.to.componentId}::${conn.to.pin}`);
  }

  const pinKey = (componentId: string, pinId: string) => `${componentId}::${pinId}`;
  const netRoot = (componentId: string, pinId: string) => uf.find(pinKey(componentId, pinId));

  const netPins = new Map<string, Array<{ componentId: string; pinId: string; pinType: PinElectricalType; fullType: string }>>();
  for (const node of nodes.values()) {
    for (const def of Object.values(node.resolved.spec.pinDefs ?? {})) {
      const root = netRoot(node.id, def.id);
      if (!netPins.has(root)) netPins.set(root, []);
      netPins.get(root)!.push({
        componentId: node.id,
        pinId: def.id,
        pinType: def.type,
        fullType: node.resolved.fullType,
      });
    }
  }

  const netHasType = (root: string, type: PinElectricalType) =>
    (netPins.get(root) ?? []).some((p) => p.pinType === type);

  // --- Anchor ---------------------------------------------------------------
  const anchor =
    order.map((id) => nodes.get(id)!).find((n) => n.resolved.fullType === 'boards/arduino_uno') ??
    order.map((id) => nodes.get(id)!).find((n) => n.resolved.fullType === 'power/battery_9v') ??
    nodes.get(order[0])!;
  const anchorIsBoard = anchor.resolved.fullType === 'boards/arduino_uno';
  const anchorIsBattery = anchor.resolved.fullType === 'power/battery_9v';
  anchor.role = 'anchor';
  anchor.depth = 0;
  anchor.side = 'right';
  anchor.rotation = 0;
  anchor.x = 0;
  anchor.y = 0;

  const anchorSideOf = (pinId: string): Side => {
    const def = anchor.resolved.spec.pinDefs?.[pinId];
    if (!def) return 'right';
    if (!anchorIsBoard) return 'right';
    const side = rotateSide(def.side, anchor.rotation);
    return side === 'left' ? 'left' : 'right';
  };

  const anchorPinEscapeRowY = (pinId: string): number => {
    const def = anchor.resolved.spec.pinDefs?.[pinId];
    if (!def) return 0;
    if (anchorIsBattery && def.side === 'top') return def.y - PIN_ESCAPE;
    if (anchorIsBattery && def.side === 'bottom') return def.y + PIN_ESCAPE;
    return def.y;
  };

  // --- Shunt detection (pull-down / pull-up resistors) -----------------------
  for (const node of nodes.values()) {
    if (node.id === anchor.id) continue;
    if (node.resolved.fullType !== 'passive/resistor') continue;
    const r1 = netRoot(node.id, 'pin1');
    const r2 = netRoot(node.id, 'pin2');
    const isSignalish = (root: string) => {
      const pins = netPins.get(root) ?? [];
      const hasLed = pins.some((p) => p.fullType === 'output/led');
      const hasAnchorSignal = pins.some(
        (p) => p.componentId === anchor.id && (p.pinType === 'digital' || p.pinType === 'analog' || p.pinType === 'pwm' || p.pinType === 'signal')
      );
      const hasInput = pins.some((p) => p.fullType === 'input/button' || p.fullType === 'input/potentiometer');
      return !hasLed && (hasAnchorSignal || hasInput);
    };
    const ground1 = netHasType(r1, 'ground');
    const ground2 = netHasType(r2, 'ground');
    const power1 = netHasType(r1, 'power');
    const power2 = netHasType(r2, 'power');

    if (ground2 && isSignalish(r1) && !ground1) {
      node.role = 'shunt';
      node.shuntKind = 'pulldown';
      node.tapPinId = 'pin1';
      node.returnPinId = 'pin2';
    } else if (ground1 && isSignalish(r2) && !ground2) {
      node.role = 'shunt';
      node.shuntKind = 'pulldown';
      node.tapPinId = 'pin2';
      node.returnPinId = 'pin1';
    } else if (power2 && isSignalish(r1) && !power1) {
      node.role = 'shunt';
      node.shuntKind = 'pullup';
      node.tapPinId = 'pin1';
      node.returnPinId = 'pin2';
    } else if (power1 && isSignalish(r2) && !power2) {
      node.role = 'shunt';
      node.shuntKind = 'pullup';
      node.tapPinId = 'pin2';
      node.returnPinId = 'pin1';
    }
  }

  // --- Seed depth-1 series chains from the anchor ---------------------------
  const visited = new Set<string>([anchor.id]);
  const queue: string[] = [];
  const seedRank = (t: PinElectricalType): number => {
    if (t === 'digital' || t === 'analog' || t === 'pwm' || t === 'signal') return 0;
    if (t === 'passive') return 1;
    if (t === 'power') return 2;
    return 3; // ground
  };

  const seedNode = (node: PlacementNode, edge: Edge, anchorPinId: string): void => {
    node.parentId = anchor.id;
    node.parentPin = anchorPinId;
    node.inputPin = edge.ownPin;
    node.depth = 1;
    node.side = anchorSideOf(anchorPinId);
    node.rotation = orient(node, node.inputPin, node.side);
    node.outputPin =
      node.resolved.fullType === 'input/potentiometer' ? undefined : otherPin(node.resolved.spec, node.inputPin);
    node.rowY = anchorPinEscapeRowY(anchorPinId);
    visited.add(node.id);
    queue.push(node.id);
  };

  for (const id of order) {
    if (id === anchor.id || visited.has(id)) continue;
    const node = nodes.get(id)!;
    if (node.role === 'shunt') continue;
    const edges = adjacency.get(id)!.filter((e) => e.otherId === anchor.id);
    if (edges.length === 0) continue;
    // Switches sit on the side of their supply pin (5V/GND) so the supply and
    // pull-down stay local; the single signal wire takes the long route instead.
    const isButton = node.resolved.fullType === 'input/button';
    const rankOf = (t: PinElectricalType): number => {
      if (!isButton) return seedRank(t);
      if (t === 'power') return 0;
      if (t === 'digital' || t === 'analog' || t === 'pwm' || t === 'signal') return 1;
      if (t === 'passive') return 2;
      return 3;
    };
    const sorted = edges
      .map((e) => ({
        e,
        rank: rankOf(getPinType(anchor.resolved.spec, e.otherPin)),
        y: anchor.resolved.spec.pinDefs?.[e.otherPin]?.y ?? 0,
      }))
      .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.y !== b.y ? a.y - b.y : a.e.otherPin < b.e.otherPin ? -1 : 1));
    if (sorted[0].rank >= 3) continue; // ground-only: defer
    seedNode(node, sorted[0].e, sorted[0].e.otherPin);
  }

  // --- BFS forward through series chains ------------------------------------
  while (queue.length > 0) {
    const curId = queue.shift()!;
    const cur = nodes.get(curId)!;
    if (!cur.outputPin) continue;
    const root = netRoot(cur.id, cur.outputPin);
    for (const pin of netPins.get(root) ?? []) {
      if (pin.componentId === cur.id || pin.componentId === anchor.id) continue;
      if (visited.has(pin.componentId)) continue;
      const next = nodes.get(pin.componentId)!;
      if (next.role === 'shunt') continue;
      next.parentId = cur.id;
      next.parentPin = cur.outputPin;
      next.inputPin = pin.pinId;
      next.side = cur.side;
      next.depth = cur.depth + 1;
      next.rotation = orient(next, next.inputPin, next.side);
      next.outputPin =
        next.resolved.fullType === 'input/potentiometer' ? undefined : otherPin(next.resolved.spec, next.inputPin);
      next.rowY = cur.rowY;
      visited.add(next.id);
      queue.push(next.id);
    }
  }

  // --- Deferred ground-only direct connections ------------------------------
  for (const id of order) {
    if (visited.has(id)) continue;
    const node = nodes.get(id)!;
    if (node.role === 'shunt') continue;
    const edges = adjacency.get(id)!.filter((e) => e.otherId === anchor.id);
    if (edges.length > 0) {
      const e = edges[0];
      seedNode(node, e, e.otherPin);
    }
  }

  // --- Remaining isolated components ----------------------------------------
  for (const id of order) {
    if (visited.has(id)) continue;
    const node = nodes.get(id)!;
    if (node.role === 'shunt') continue;
    node.role = 'isolated';
    node.depth = 1;
    node.side = 'right';
    node.rotation = 0;
    node.inputPin = Object.keys(node.resolved.spec.pinDefs ?? {})[0];
    node.rowY = 0;
    visited.add(id);
  }

  // --- Column X placement (anchor-local coordinates) -------------------------
  const placedNodes = () => Array.from(nodes.values()).filter((n) => n.role !== 'shunt' && n.role !== 'isolated');
  const maxDepth = Math.max(1, ...placedNodes().map((n) => n.depth));

  for (const side of ['left', 'right'] as const) {
    const sideSign = side === 'right' ? 1 : -1;
    let facingX: number;
    if (anchorIsBoard) {
      facingX = (side === 'right' ? 100 : -100) + sideSign * FIRST_GAP;
    } else if (anchorIsBattery && side === 'right') {
      const pos = anchor.resolved.spec.pinDefs.positive;
      facingX = pos.x + FIRST_GAP;
    } else {
      facingX = sideSign * FIRST_GAP;
    }

    for (let depth = 1; depth <= maxDepth; depth++) {
      const layer = placedNodes().filter((n) => n.side === side && n.depth === depth);
      if (layer.length === 0) {
        facingX = facingX + sideSign * SERIES_GAP;
        continue;
      }
      const outXs: number[] = [];
      for (const node of layer) {
        const inOff = pinOffset(node.resolved.spec, node.inputPin, node.rotation);
        node.x = facingX - inOff.x;
        node.y = node.rowY - inOff.y;
        if (node.outputPin) {
          const outOff = pinOffset(node.resolved.spec, node.outputPin, node.rotation);
          outXs.push(node.x + outOff.x);
        }
      }
      if (outXs.length > 0) {
        const outX = side === 'right' ? Math.max(...outXs) : Math.min(...outXs);
        facingX = outX + sideSign * SERIES_GAP;
      }
    }
  }

  // --- Shunt placement -------------------------------------------------------
  for (const node of nodes.values()) {
    if (node.role !== 'shunt' || !node.tapPinId) continue;
    const tapRoot = netRoot(node.id, node.tapPinId);
    const netPinsList = netPins.get(tapRoot) ?? [];

    // Locate the horizontal row the shunt taps into
    let side: Side = 'right';
    let rowY = 0;
    let tapX = 0;
    let anchorX = 0;

    const placedPin = netPinsList.find((p) => {
      const n = nodes.get(p.componentId);
      return n && n.role !== 'shunt' && n.role !== 'anchor' && n.id !== node.id && n.role !== 'isolated';
    });
    if (placedPin) {
      const pNode = nodes.get(placedPin.componentId)!;
      side = pNode.side;
      rowY = pNode.rowY;
      tapX = pinWorldX(pNode, placedPin.pinId);
    }
    const anchorPin = netPinsList.find((p) => p.componentId === anchor.id);
    if (anchorPin) {
      const def = anchor.resolved.spec.pinDefs?.[anchorPin.pinId];
      anchorX = def?.x ?? 0;
      if (!placedPin) {
        side = anchorSideOf(anchorPin.pinId);
        rowY = anchorPinEscapeRowY(anchorPin.pinId);
      }
    }
    const sideSign = side === 'right' ? 1 : -1;
    if (!placedPin && !anchorPin) {
      // Fallback: tap into anchor right side
      side = 'right';
      rowY = 0;
      anchorX = 100;
      tapX = anchorX + FIRST_GAP;
    } else if (!placedPin) {
      tapX = anchorX + sideSign * FIRST_GAP;
    } else if (!anchorPin) {
      anchorX = tapX - sideSign * FIRST_GAP;
    }

    const xMin = Math.min(anchorX, tapX);
    const xMax = Math.max(anchorX, tapX);
    // Place the shunt one grid cell outward from the tap pin (away from the
    // board) so its wire leaves the component pin directly and leaves a clear
    // routing lane between the shunt and the switch body.
    let shuntX = placedPin ? tapX + sideSign * 20 : (xMin + xMax) / 2;
    if (xMax - xMin < 20) shuntX = xMin + sideSign * (FIRST_GAP / 2);

    // Orientation: vertical resistor with the tap pin on top (pull-down)
    const tapIsPin1 = node.tapPinId === 'pin1';
    const rotation = node.shuntKind === 'pulldown' ? (tapIsPin1 ? 90 : 270) : tapIsPin1 ? 270 : 90;
    node.rotation = rotation;
    node.side = side;
    const tapOff = pinOffset(node.resolved.spec, node.tapPinId, rotation);
    const stub = node.shuntKind === 'pulldown' ? SHUNT_STUB : -SHUNT_STUB;
    const tapWorldY = rowY + stub;
    node.x = shuntX - tapOff.x;
    node.y = tapWorldY - tapOff.y;

    // Nudge horizontally if the shunt body would overlap an existing body
    const allOthers = Array.from(nodes.values()).filter(
      (n) => n.id !== node.id && n.role !== 'shunt' && n.role !== 'isolated' && n.id !== anchor.id
    );
    const anchorRect = worldBodyRect(anchor);
    const candidates: number[] = [];
    for (let x = shuntX; x <= xMax - 8; x += 10) candidates.push(x);
    for (let x = shuntX; x >= xMin + 8; x -= 10) candidates.push(x);
    for (const cx of candidates) {
      const testX = cx - tapOff.x;
      const rect = {
        minX: testX + bodyRectLocal(node.resolved.spec, rotation).minX,
        minY: node.y + bodyRectLocal(node.resolved.spec, rotation).minY,
        maxX: testX + bodyRectLocal(node.resolved.spec, rotation).maxX,
        maxY: node.y + bodyRectLocal(node.resolved.spec, rotation).maxY,
      };
      const collides =
        rectsOverlap(rect, anchorRect, 8) ||
        allOthers.some((o) => rectsOverlap(rect, worldBodyRect(o), 8));
      if (!collides) {
        node.x = testX;
        break;
      }
    }
    node.shuntTapRowY = rowY;
  }

  // --- Collision resolution between rows (same side) ------------------------
  for (const side of ['left', 'right'] as const) {
    const seriesNodes = placedNodes().filter((n) => n.side === side && n.role === 'series');
    const rows = new Map<number, PlacementNode[]>();
    for (const n of seriesNodes) {
      const key = Math.round(n.rowY);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key)!.push(n);
    }
    const sortedRows = Array.from(rows.entries()).sort((a, b) => a[0] - b[0]);
    // Row extent includes the body, the pins AND their escape stubs, so a lower
    // row's upright LED bulb never overlaps the upper row's pins/leads.
    const rowExtent = (n: PlacementNode) => {
      const r = worldBodyRect(n);
      let minX = r.minX, minY = r.minY, maxX = r.maxX, maxY = r.maxY;
      for (const def of Object.values(n.resolved.spec.pinDefs ?? {})) {
        const px = pinWorldX(n, def.id);
        const py = pinWorldY(n, def.id);
        minX = Math.min(minX, px); maxX = Math.max(maxX, px);
        minY = Math.min(minY, py); maxY = Math.max(maxY, py);
        const side = rotateSide(def.side, n.rotation);
        const ex = side === 'left' ? -20 : side === 'right' ? 20 : 0;
        const ey = side === 'top' ? -20 : side === 'bottom' ? 20 : 0;
        minX = Math.min(minX, px + ex); maxX = Math.max(maxX, px + ex);
        minY = Math.min(minY, py + ey); maxY = Math.max(maxY, py + ey);
      }
      return { minX, minY, maxX, maxY };
    };
    const placedRects: Array<{ minX: number; minY: number; maxX: number; maxY: number }> = [];
    for (const [, rowNodes] of sortedRows) {
      let shift = 0;
      for (const n of rowNodes) {
        const r = rowExtent(n);
        for (const pr of placedRects) {
          if (r.minX < pr.maxX + 8 && r.maxX > pr.minX - 8 && r.minY < pr.maxY + ROW_CLEARANCE && r.maxY > pr.minY - ROW_CLEARANCE) {
            shift = Math.max(shift, pr.maxY + ROW_CLEARANCE - r.minY);
          }
        }
      }
      if (shift > 0) {
        for (const n of rowNodes) {
          n.y += shift;
          n.rowY += shift;
        }
      }
      for (const n of rowNodes) placedRects.push(rowExtent(n));
    }
  }

  // --- Isolated components: compact grid to the right ------------------------
  const isolated = Array.from(nodes.values()).filter((n) => n.role === 'isolated');
  if (isolated.length > 0) {
    const rects = Array.from(nodes.values())
      .filter((n) => n.role !== 'isolated')
      .map(worldBodyRect);
    const maxX = rects.length ? Math.max(...rects.map((r) => r.maxX)) : 0;
    const minY = rects.length ? Math.min(...rects.map((r) => r.minY)) : 0;
    isolated.forEach((n, i) => {
      n.x = maxX + 140 + Math.floor(i / 4) * 160;
      n.y = minY + 60 + (i % 4) * 120;
    });
  }

  // --- Centre the composition in the canvas ---------------------------------
  const allRects: Array<{ minX: number; minY: number; maxX: number; maxY: number }> = [];
  for (const node of nodes.values()) {
    const r = worldBodyRect(node);
    // Label allowance: labels sit above bodies (and id above battery)
    allRects.push({
      minX: r.minX - 12,
      minY: r.minY - 28,
      maxX: r.maxX + 12,
      maxY: r.maxY + 12,
    });
    for (const def of Object.values(node.resolved.spec.pinDefs ?? {})) {
      const px = pinWorldX(node, def.id);
      const py = pinWorldY(node, def.id);
      allRects.push({ minX: px - 4, minY: py - 4, maxX: px + 4, maxY: py + 4 });
    }
  }
  const minX = Math.min(...allRects.map((r) => r.minX));
  const maxX = Math.max(...allRects.map((r) => r.maxX));
  const minY = Math.min(...allRects.map((r) => r.minY));
  const maxY = Math.max(...allRects.map((r) => r.maxY));

  let dx = CANVAS_W / 2 - (minX + maxX) / 2;
  let dy = CANVAS_H / 2 - (minY + maxY) / 2;
  dx = Math.min(Math.max(dx, CANVAS_MARGIN - minX), CANVAS_W - CANVAS_MARGIN - maxX);
  dy = Math.min(Math.max(dy, CANVAS_MARGIN - minY), CANVAS_H - CANVAS_MARGIN - maxY);
  dx = Math.round(dx / 10) * 10;
  dy = Math.round(dy / 10) * 10;
  for (const node of nodes.values()) {
    node.x += dx;
    node.y += dy;
  }

  // --- Prefer a nearby equivalent ground pin on the anchor ------------------
  // When a schematic references only ONE board ground pin, a component placed
  // on the opposite side is rewired to the nearest ground pin on its own side
  // (e.g. the potentiometer on the left uses GND_2 instead of looping over the
  // board to the right-side GND). Explicit multi-ground circuits (GND_1 + GND_2)
  // are left untouched.
  const rewrittenConnections = validConnections.map((c) => ({ ...c, from: { ...c.from }, to: { ...c.to } }));
  if (anchorIsBoard) {
    const anchorGroundPins = Object.values(anchor.resolved.spec.pinDefs ?? {}).filter(
      (p) => p.type === 'ground'
    );
    const referencedGroundPins = new Set<string>();
    for (const conn of validConnections) {
      if (conn.from.componentId === anchor.id) {
        const def = anchor.resolved.spec.pinDefs?.[conn.from.pin];
        if (def?.type === 'ground') referencedGroundPins.add(conn.from.pin);
      }
      if (conn.to.componentId === anchor.id) {
        const def = anchor.resolved.spec.pinDefs?.[conn.to.pin];
        if (def?.type === 'ground') referencedGroundPins.add(conn.to.pin);
      }
    }
    if (referencedGroundPins.size === 1) {
      for (const conn of rewrittenConnections) {
        const endpoints: Array<['from' | 'to', string, string]> = [
          ['from', conn.from.componentId, conn.from.pin],
          ['to', conn.to.componentId, conn.to.pin],
        ];
        for (const [endKey, compId, pinId] of endpoints) {
          if (compId !== anchor.id) continue;
          const def = anchor.resolved.spec.pinDefs?.[pinId];
          if (!def || def.type !== 'ground') continue;
          const otherId = endKey === 'from' ? conn.to.componentId : conn.from.componentId;
          const otherPin = endKey === 'from' ? conn.to.pin : conn.from.pin;
          const otherNode = nodes.get(otherId);
          if (!otherNode || otherNode.id === anchor.id) continue;
          const wantSide = otherNode.side;
          const currentSide = rotateSide(def.side, anchor.rotation) === 'left' ? 'left' : 'right';
          if (currentSide === wantSide) continue;
          const otherY = pinWorldY(otherNode, otherPin);
          const candidates = anchorGroundPins
            .filter((p) => {
              const s = rotateSide(p.side, anchor.rotation);
              return (s === 'left' ? 'left' : 'right') === wantSide;
            })
            .sort((a, b) => Math.abs(anchor.y + a.y - otherY) - Math.abs(anchor.y + b.y - otherY));
          if (candidates.length === 0) continue;
          if (endKey === 'from') conn.from.pin = candidates[0].id;
          else conn.to.pin = candidates[0].id;
        }
      }
    }
  }

  // --- Materialise CanvasComponents ------------------------------------------
  const components: CanvasComponent[] = [];
  for (const id of order) {
    const node = nodes.get(id)!;
    const spec = node.resolved.spec;
    components.push({
      instanceId: node.id,
      libraryComponentId: node.resolved.fullType,
      x: node.x,
      y: node.y,
      width: spec.width,
      height: spec.height,
      name: spec.name,
      rotation: node.rotation,
      color: node.color || spec.defaultColor,
      value: node.value || spec.defaultValue,
    });
  }

  const connections: Wire[] = rewrittenConnections.map((c) => ({
    id: c.id,
    startComponentId: c.from.componentId,
    startPinId: c.from.pin,
    endComponentId: c.to.componentId,
    endPinId: c.to.pin,
    color: c.color,
  }));

  return { components, connections };
}

/** Legacy helper kept for callers that only need a simple grid arrangement. */
export function calculateSmartLayout(componentsToLayout: CanvasComponent[]): CanvasComponent[] {
  const groups: Record<string, CanvasComponent[]> = {
    power: [],
    boards: [],
    input: [],
    passive: [],
    output: [],
    other: [],
  };
  for (const comp of componentsToLayout) {
    const category = comp.libraryComponentId?.split('/')[0] as keyof typeof componentLibrary;
    if (category && groups[category]) groups[category].push(comp);
    else groups.other.push(comp);
  }
  const positioned: CanvasComponent[] = [];
  let cursorX = 160;
  for (const category of ['power', 'boards', 'input', 'passive', 'output', 'other']) {
    let cursorY = 200;
    for (const comp of groups[category]) {
      positioned.push({ ...comp, x: cursorX, y: cursorY });
      cursorY += 140;
    }
    cursorX += 220;
  }
  return positioned;
}

export function createComponentObject(compData: any, fullType: string): CanvasComponent {
  const resolved = getSpecByType(fullType);
  const spec = resolved?.spec;
  return {
    instanceId: compData.id || `comp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    libraryComponentId: resolved?.fullType || fullType || 'unknown/unknown',
    x: compData.position?.x || 0,
    y: compData.position?.y || 0,
    width: spec?.width || 100,
    height: spec?.height || 100,
    name: spec?.name || 'Unknown',
    rotation: compData.rotation || 0,
    color: compData.properties?.color || spec?.defaultColor,
    value: compData.properties?.value || spec?.defaultValue,
  };
}
