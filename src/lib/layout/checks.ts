import type { CanvasComponent } from '@/lib/types';
import { getSpecForComponent } from '@/lib/pins/registry';
import {
  getBodyWorldRect,
  getPinWorldPosition,
  inflateRect,
  rotateSide,
} from '@/lib/geometry/transform';

export const CANVAS_BOUNDS = { minX: 0, minY: 0, maxX: 1600, maxY: 900 };

/** Check human-placement invariants: no overlapping bodies, inside canvas, aligned series chains. */
export function checkLayoutInvariants(
  components: CanvasComponent[],
  connections: Array<{
    startComponentId: string;
    startPinId: string;
    endComponentId: string;
    endPinId: string;
  }>
): string[] {
  const failures: string[] = [];
  const bodies = new Map<string, ReturnType<typeof getBodyWorldRect>>();
  for (const comp of components) {
    const resolved = getSpecForComponent(comp);
    if (!resolved) continue;
    const rect = getBodyWorldRect(comp, resolved.spec);
    bodies.set(comp.instanceId, rect);
    if (
      rect.minX < CANVAS_BOUNDS.minX ||
      rect.minY < CANVAS_BOUNDS.minY ||
      rect.maxX > CANVAS_BOUNDS.maxX ||
      rect.maxY > CANVAS_BOUNDS.maxY
    ) {
      failures.push(`Component ${comp.instanceId} extends outside the canvas.`);
    }
  }

  const ids = Array.from(bodies.keys());
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = inflateRect(bodies.get(ids[i])!, 8);
      const b = bodies.get(ids[j])!;
      const overlap =
        Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX) > 0 &&
        Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY) > 0;
      if (overlap) failures.push(`Components ${ids[i]} and ${ids[j]} overlap.`);
    }
  }

  // Series chains should be horizontally aligned: when two components are
  // connected directly (no board in between), their connected pins should
  // share the same y so the wire is a straight horizontal run.
  const compById = new Map(components.map((c) => [c.instanceId, c]));
  for (const conn of connections) {
    const from = compById.get(conn.startComponentId);
    const to = compById.get(conn.endComponentId);
    if (!from || !to) continue;
    const fromResolved = getSpecForComponent(from);
    const toResolved = getSpecForComponent(to);
    if (!fromResolved || !toResolved) continue;
    if (fromResolved.fullType.startsWith('boards/') || toResolved.fullType.startsWith('boards/')) continue;
    if (fromResolved.fullType === 'power/battery_9v' || toResolved.fullType === 'power/battery_9v') continue;
    const p1 = getPinWorldPosition(from, fromResolved.spec, conn.startPinId);
    const p2 = getPinWorldPosition(to, toResolved.spec, conn.endPinId);
    if (!p1 || !p2) continue;

    // Only horizontal-facing connections must share the same y (series chains).
    // Vertical shunts (pull-down resistors) intentionally connect vertically.
    const fromDef = fromResolved.spec.pinDefs?.[conn.startPinId];
    const toDef = toResolved.spec.pinDefs?.[conn.endPinId];
    if (!fromDef || !toDef) continue;
    const fromSide = rotateSide(fromDef.side, from.rotation ?? 0);
    const toSide = rotateSide(toDef.side, to.rotation ?? 0);
    const fromHoriz = fromSide === 'left' || fromSide === 'right';
    const toHoriz = toSide === 'left' || toSide === 'right';
    if (!fromHoriz || !toHoriz) continue;

    if (Math.abs(p1.y - p2.y) > 1) {
      failures.push(
        `Series connection ${conn.startComponentId}:${conn.startPinId} → ${conn.endComponentId}:${conn.endPinId} is not horizontally aligned (Δy=${Math.abs(p1.y - p2.y).toFixed(1)}).`
      );
    }
  }

  return failures;
}
