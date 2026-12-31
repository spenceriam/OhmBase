import { describe, expect, it } from 'vitest';
import {
  buildWirePathD,
  detectHops,
  detectJunctions,
  routeWires,
  type RoutedWire,
} from '@/lib/routing/router';
import { getSpecByType } from '@/lib/pins/registry';
import {
  getBodyWorldRect,
  getPinWorldPosition,
  inflateRect,
} from '@/lib/geometry/transform';
import type { CanvasComponent, Wire } from '@/lib/types';

function place(
  instanceId: string,
  type: string,
  x: number,
  y: number,
  rotation = 0
): CanvasComponent {
  const resolved = getSpecByType(type);
  if (!resolved) throw new Error(`Unknown type ${type}`);
  return {
    instanceId,
    libraryComponentId: resolved.fullType,
    x,
    y,
    width: resolved.spec.width,
    height: resolved.spec.height,
    name: resolved.spec.name,
    rotation,
  };
}

function wire(
  id: string,
  fromComp: string,
  fromPin: string,
  toComp: string,
  toPin: string,
  color = '#0066CC'
): Wire {
  return {
    id,
    startComponentId: fromComp,
    startPinId: fromPin,
    endComponentId: toComp,
    endPinId: toPin,
    color,
  };
}

function segmentEntersRectInterior(
  seg: { x1: number; y1: number; x2: number; y2: number },
  rect: { minX: number; minY: number; maxX: number; maxY: number }
): boolean {
  const eps = 0.01;
  const segMinX = Math.min(seg.x1, seg.x2);
  const segMaxX = Math.max(seg.x1, seg.x2);
  const segMinY = Math.min(seg.y1, seg.y2);
  const segMaxY = Math.max(seg.y1, seg.y2);
  const overlapX = Math.min(segMaxX, rect.maxX - eps) - Math.max(segMinX, rect.minX + eps);
  const overlapY = Math.min(segMaxY, rect.maxY - eps) - Math.max(segMinY, rect.minY + eps);
  return overlapX > 0 && overlapY > 0;
}

function countCrossings(routes: RoutedWire[]): Array<{ a: string; b: string; x: number; y: number }> {
  const crossings: Array<{ a: string; b: string; x: number; y: number }> = [];
  for (let i = 0; i < routes.length; i++) {
    for (let j = i + 1; j < routes.length; j++) {
      const a = routes[i];
      const b = routes[j];
      if (a.netId === b.netId) continue;
      for (const sa of a.segments) {
        for (const sb of b.segments) {
          const aH = Math.abs(sa.y1 - sa.y2) < 1e-6;
          const aV = Math.abs(sa.x1 - sa.x2) < 1e-6;
          const bH = Math.abs(sb.y1 - sb.y2) < 1e-6;
          const bV = Math.abs(sb.x1 - sb.x2) < 1e-6;
          if (!((aH && bV) || (aV && bH))) continue;
          const h = aH ? sa : sb;
          const v = aV ? sa : sb;
          const x = v.x1;
          const y = h.y1;
          const hMin = Math.min(h.x1, h.x2);
          const hMax = Math.max(h.x1, h.x2);
          const vMin = Math.min(v.y1, v.y2);
          const vMax = Math.max(v.y1, v.y2);
          if (x > hMin + 0.5 && x < hMax - 0.5 && y > vMin + 0.5 && y < vMax - 0.5) {
            crossings.push({ a: a.wireId, b: b.wireId, x, y });
          }
        }
      }
    }
  }
  return crossings;
}

describe('router invariants', () => {
  const components = [
    place('U1', 'arduino_uno', 400, 400),
    place('R1', 'resistor', 760, 360),
    place('LED1', 'led', 860, 520),
    place('BTN1', 'button', 760, 640),
    place('R2', 'resistor', 760, 720),
  ];

  const connections: Wire[] = [
    wire('w1', 'U1', 'D13', 'R1', 'pin1'),
    wire('w2', 'R1', 'pin2', 'LED1', 'anode'),
    wire('w3', 'LED1', 'cathode', 'U1', 'GND'),
    wire('w4', 'U1', '5V', 'BTN1', '1', '#DC3545'),
    wire('w5', 'BTN1', '2', 'U1', 'D2'),
    wire('w6', 'BTN1', '2', 'R2', 'pin1'),
    wire('w7', 'R2', 'pin2', 'U1', 'GND_1', '#000000'),
  ];

  const result = routeWires(components, connections);

  it('routes every wire between exact pin centres', () => {
    expect(result.warnings).toEqual([]);
    expect(result.wires).toHaveLength(connections.length);
    for (const w of connections) {
      const routed = result.byWireId[w.id];
      expect(routed, `missing route for ${w.id}`).toBeTruthy();
      const startComp = components.find((c) => c.instanceId === w.startComponentId)!;
      const endComp = components.find((c) => c.instanceId === w.endComponentId)!;
      const startPos = getPinWorldPosition(startComp, getSpecByType(startComp.libraryComponentId)!.spec, w.startPinId)!;
      const endPos = getPinWorldPosition(endComp, getSpecByType(endComp.libraryComponentId)!.spec, w.endPinId)!;
      expect(routed.points[0]).toEqual(startPos);
      expect(routed.points[routed.points.length - 1]).toEqual(endPos);
    }
  });

  it('produces only axis-aligned segments', () => {
    for (const routed of result.wires) {
      for (const seg of routed.segments) {
        const orthogonal = Math.abs(seg.x1 - seg.x2) < 1e-6 || Math.abs(seg.y1 - seg.y2) < 1e-6;
        expect(orthogonal, `${routed.wireId} has a diagonal segment`).toBe(true);
      }
    }
  });

  it('never routes through a component body', () => {
    for (const routed of result.wires) {
      for (const seg of routed.segments) {
        for (const comp of components) {
          const spec = getSpecByType(comp.libraryComponentId)!.spec;
          const rect = inflateRect(getBodyWorldRect(comp, spec), 10);
          expect(
            segmentEntersRectInterior(seg, rect),
            `${routed.wireId} passes through ${comp.instanceId}`
          ).toBe(false);
        }
      }
    }
  });

  it('has no collinear overlap between different nets', () => {
    for (let i = 0; i < result.wires.length; i++) {
      for (let j = i + 1; j < result.wires.length; j++) {
        const a = result.wires[i];
        const b = result.wires[j];
        if (a.netId === b.netId) continue;
        for (const sa of a.segments) {
          for (const sb of b.segments) {
            const aH = Math.abs(sa.y1 - sa.y2) < 1e-6;
            const aV = Math.abs(sa.x1 - sa.x2) < 1e-6;
            const bH = Math.abs(sb.y1 - sb.y2) < 1e-6;
            const bV = Math.abs(sb.x1 - sb.x2) < 1e-6;
            if (aH && bH && Math.abs(sa.y1 - sb.y1) < 1e-6) {
              const overlap = Math.min(Math.max(sa.x1, sa.x2), Math.max(sb.x1, sb.x2)) -
                Math.max(Math.min(sa.x1, sa.x2), Math.min(sb.x1, sb.x2));
              expect(overlap, `${a.wireId} overlaps ${b.wireId} horizontally`).toBeLessThanOrEqual(1);
            }
            if (aV && bV && Math.abs(sa.x1 - sb.x1) < 1e-6) {
              const overlap = Math.min(Math.max(sa.y1, sa.y2), Math.max(sb.y1, sb.y2)) -
                Math.max(Math.min(sa.y1, sa.y2), Math.min(sb.y1, sb.y2));
              expect(overlap, `${a.wireId} overlaps ${b.wireId} vertically`).toBeLessThanOrEqual(1);
            }
          }
        }
      }
    }
  });

  it('draws a hop at every different-net crossing', () => {
    const crossings = countCrossings(result.wires);
    const hopPoints = result.wires.flatMap((w) => w.hops.map((h) => ({ x: h.x, y: h.y })));
    for (const crossing of crossings) {
      const hasHop = hopPoints.some(
        (p) => Math.abs(p.x - crossing.x) < 0.01 && Math.abs(p.y - crossing.y) < 0.01
      );
      expect(hasHop, `crossing at (${crossing.x}, ${crossing.y}) has no hop`).toBe(true);
    }
    for (const routed of result.wires) {
      if (routed.hops.length > 0) expect(routed.pathD).toContain('A ');
    }
  });

  it('handles rotated components', () => {
    const rotatedComponents = [
      place('U1', 'arduino_uno', 400, 400),
      place('R1', 'resistor', 760, 360, 90),
      place('LED1', 'led', 860, 520, 180),
    ];
    const rotatedWires = [
      wire('w1', 'U1', 'D13', 'R1', 'pin1'),
      wire('w2', 'R1', 'pin2', 'LED1', 'anode'),
      wire('w3', 'LED1', 'cathode', 'U1', 'GND'),
    ];
    const rotated = routeWires(rotatedComponents, rotatedWires);
    expect(rotated.wires).toHaveLength(3);
    for (const w of rotatedWires) {
      const routed = rotated.byWireId[w.id];
      const startComp = rotatedComponents.find((c) => c.instanceId === w.startComponentId)!;
      const endComp = rotatedComponents.find((c) => c.instanceId === w.endComponentId)!;
      const startPos = getPinWorldPosition(startComp, getSpecByType(startComp.libraryComponentId)!.spec, w.startPinId)!;
      const endPos = getPinWorldPosition(endComp, getSpecByType(endComp.libraryComponentId)!.spec, w.endPinId)!;
      expect(routed.points[0]).toEqual(startPos);
      expect(routed.points[routed.points.length - 1]).toEqual(endPos);
      for (const seg of routed.segments) {
        expect(Math.abs(seg.x1 - seg.x2) < 1e-6 || Math.abs(seg.y1 - seg.y2) < 1e-6).toBe(true);
      }
    }
  });
});

describe('hop detection & path building', () => {
  const horizontal = (netId: string, wireId = 'a'): RoutedWire => ({
    wireId,
    netId,
    points: [{ x: 0, y: 50 }, { x: 100, y: 50 }],
    segments: [{ x1: 0, y1: 50, x2: 100, y2: 50 }],
    hops: [],
    pathD: '',
  });
  const vertical = (netId: string, wireId = 'b'): RoutedWire => ({
    wireId,
    netId,
    points: [{ x: 50, y: 0 }, { x: 50, y: 100 }],
    segments: [{ x1: 50, y1: 0, x2: 50, y2: 100 }],
    hops: [],
    pathD: '',
  });

  it('adds a hop on the vertical wire at a perpendicular crossing', () => {
    const a = horizontal('net1');
    const b = vertical('net2');
    detectHops([a, b]);
    expect(a.hops).toHaveLength(0);
    expect(b.hops).toHaveLength(1);
    expect(b.hops[0]).toMatchObject({ x: 50, y: 50, orientation: 'v', overWireId: 'a' });
    const d = buildWirePathD(b.points, b.hops);
    expect(d).toMatch(/^M 50 0 L 50 4[0-9]/);
    expect(d).toContain('A 6 6 0 0 1');
  });

  it('does not add a hop for same-net crossings', () => {
    const a = horizontal('net1');
    const b = vertical('net1');
    detectHops([a, b]);
    expect(b.hops).toHaveLength(0);
  });

  it('does not add a hop when wires only touch at an endpoint', () => {
    const a = horizontal('net1');
    const b = vertical('net2');
    b.points = [{ x: 50, y: 50 }, { x: 50, y: 100 }];
    b.segments = [{ x1: 50, y1: 50, x2: 50, y2: 100 }];
    detectHops([a, b]);
    expect(b.hops).toHaveLength(0);
  });

  it('keeps plain polylines unchanged when there are no hops', () => {
    const d = buildWirePathD(
      [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 60 }],
      []
    );
    expect(d).toBe('M 0 0 L 40 0 L 40 60');
  });

  it('detects same-net T-junction dots but never at different-net crossings', () => {
    const trunk: RoutedWire = {
      wireId: 'trunk',
      netId: 'gnd',
      points: [{ x: 0, y: 100 }, { x: 200, y: 100 }],
      segments: [{ x1: 0, y1: 100, x2: 200, y2: 100 }],
      hops: [],
      pathD: '',
    };
    const tap: RoutedWire = {
      wireId: 'tap',
      netId: 'gnd',
      points: [{ x: 80, y: 40 }, { x: 80, y: 100 }],
      segments: [{ x1: 80, y1: 40, x2: 80, y2: 100 }],
      hops: [],
      pathD: '',
    };
    const junctions = detectJunctions([trunk, tap], new Map([['trunk', '#000000'], ['tap', '#000000']]));
    expect(junctions).toHaveLength(1);
    expect(junctions[0]).toMatchObject({ x: 80, y: 100, netId: 'gnd', color: '#000000' });

    // Different nets crossing do not create a junction
    const otherNet = { ...tap, netId: 'sig', wireId: 'sig' };
    expect(detectJunctions([trunk, otherNet])).toEqual([]);
  });
});
