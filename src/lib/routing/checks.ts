import type { CanvasComponent, Wire } from '@/lib/types';
import { getSpecForComponent } from '@/lib/pins/registry';
import { getBodyWorldRect, getPinWorldPosition, inflateRect } from '@/lib/geometry/transform';
import { routeWires, ROUTE_CLEARANCE, type RoutedWire } from './router';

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

export function countDifferentNetCrossings(routes: RoutedWire[]) {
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

/** Validate all geometric routing invariants for a placed schematic. */
export function checkRoutingInvariants(
  components: CanvasComponent[],
  connections: Wire[]
): { failures: string[]; routeWarnings: string[]; crossings: number; hops: number; junctions: number } {
  const result = routeWires(components, connections);
  const failures: string[] = [];

  if (result.wires.length !== connections.length) {
    const routedIds = new Set(result.wires.map((w) => w.wireId));
    for (const w of connections) {
      if (!routedIds.has(w.id)) failures.push(`Wire ${w.id} was not routed.`);
    }
  }

  const componentById = new Map(components.map((c) => [c.instanceId, c]));
  const specById = new Map(
    components.map((c) => [c.instanceId, getSpecForComponent(c)?.spec ?? null])
  );

  for (const w of connections) {
    const routed = result.byWireId[w.id];
    if (!routed) continue;

    const startComp = componentById.get(w.startComponentId);
    const endComp = componentById.get(w.endComponentId);
    const startSpec = specById.get(w.startComponentId);
    const endSpec = specById.get(w.endComponentId);
    if (!startComp || !endComp || !startSpec || !endSpec) {
      failures.push(`Wire ${w.id} references a missing component.`);
      continue;
    }
    const startPos = getPinWorldPosition(startComp, startSpec, w.startPinId);
    const endPos = getPinWorldPosition(endComp, endSpec, w.endPinId);
    if (!startPos || !endPos) {
      failures.push(`Wire ${w.id} references a missing pin.`);
      continue;
    }
    const first = routed.points[0];
    const last = routed.points[routed.points.length - 1];
    if (!first || !last || Math.abs(first.x - startPos.x) > 0.01 || Math.abs(first.y - startPos.y) > 0.01) {
      failures.push(`Wire ${w.id} does not start exactly at pin ${w.startPinId}.`);
    }
    if (!last || Math.abs(last.x - endPos.x) > 0.01 || Math.abs(last.y - endPos.y) > 0.01) {
      failures.push(`Wire ${w.id} does not end exactly at pin ${w.endPinId}.`);
    }

    for (let i = 1; i < routed.points.length; i++) {
      const a = routed.points[i - 1];
      const b = routed.points[i];
      if (Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6) {
        failures.push(`Wire ${w.id} contains a zero-length segment.`);
      }
    }

    for (const seg of routed.segments) {
      const orthogonal = Math.abs(seg.x1 - seg.x2) < 1e-6 || Math.abs(seg.y1 - seg.y2) < 1e-6;
      if (!orthogonal) failures.push(`Wire ${w.id} contains a diagonal segment.`);
      for (const comp of components) {
        const spec = specById.get(comp.instanceId);
        if (!spec) continue;
        const rect = inflateRect(getBodyWorldRect(comp, spec), ROUTE_CLEARANCE);
        if (segmentEntersRectInterior(seg, rect)) {
          failures.push(`Wire ${w.id} passes through component ${comp.instanceId}.`);
        }
      }
    }
  }

  // Collinear overlap between different nets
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
            const overlap =
              Math.min(Math.max(sa.x1, sa.x2), Math.max(sb.x1, sb.x2)) -
              Math.max(Math.min(sa.x1, sa.x2), Math.min(sb.x1, sb.x2));
            if (overlap > 1) failures.push(`Wire ${a.wireId} overlaps wire ${b.wireId} collinearly.`);
          }
          if (aV && bV && Math.abs(sa.x1 - sb.x1) < 1e-6) {
            const overlap =
              Math.min(Math.max(sa.y1, sa.y2), Math.max(sb.y1, sb.y2)) -
              Math.max(Math.min(sa.y1, sa.y2), Math.min(sb.y1, sb.y2));
            if (overlap > 1) failures.push(`Wire ${a.wireId} overlaps wire ${b.wireId} collinearly.`);
          }
        }
      }
    }
  }

  // Every crossing must have a hop
  const crossings = countDifferentNetCrossings(result.wires);
  const hopPoints = result.wires.flatMap((w) => w.hops.map((h) => ({ x: h.x, y: h.y })));
  for (const crossing of crossings) {
    const hasHop = hopPoints.some(
      (p) => Math.abs(p.x - crossing.x) < 0.01 && Math.abs(p.y - crossing.y) < 0.01
    );
    if (!hasHop) {
      failures.push(`Crossing at (${crossing.x}, ${crossing.y}) has no hop symbol.`);
    }
  }
  for (const routed of result.wires) {
    if (routed.hops.length > 0 && !routed.pathD.includes('A ')) {
      failures.push(`Wire ${routed.wireId} has hops but no arc in its path.`);
    }
  }

  // Every same-net endpoint landing on another same-net segment interior must
  // have a junction dot.
  for (const a of result.wires) {
    for (const b of result.wires) {
      if (a.wireId === b.wireId || a.netId !== b.netId) continue;
      for (const seg of a.segments) {
        for (const p of b.points) {
          const horizontal = Math.abs(seg.y1 - seg.y2) < 1e-6;
          const vertical = Math.abs(seg.x1 - seg.x2) < 1e-6;
          let onSegment = false;
          if (horizontal && Math.abs(p.y - seg.y1) < 1e-6) {
            const min = Math.min(seg.x1, seg.x2);
            const max = Math.max(seg.x1, seg.x2);
            onSegment = p.x > min + 1e-6 && p.x < max - 1e-6;
          } else if (vertical && Math.abs(p.x - seg.x1) < 1e-6) {
            const min = Math.min(seg.y1, seg.y2);
            const max = Math.max(seg.y1, seg.y2);
            onSegment = p.y > min + 1e-6 && p.y < max - 1e-6;
          }
          if (!onSegment) continue;
          const hasJunction = result.junctions.some(
            (j) => Math.abs(j.x - p.x) < 0.01 && Math.abs(j.y - p.y) < 0.01 && j.netId === a.netId
          );
          if (!hasJunction) {
            failures.push(
              `Same-net T-junction at (${p.x}, ${p.y}) between ${a.wireId} and ${b.wireId} has no junction dot.`
            );
          }
        }
      }
    }
  }

  return {
    failures,
    routeWarnings: result.warnings,
    crossings: crossings.length,
    hops: hopPoints.length,
    junctions: result.junctions.length,
  };
}
