import type { BodyRect, CanvasComponent, ComponentSpec, PinSide, Point } from '@/lib/types';

/** Rotate a point around a centre using the same convention as SVG rotate(). */
export function rotatePoint(point: Point, center: Point, degrees: number): Point {
  if (!degrees) return { x: point.x, y: point.y };
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

export function normalizeAngle(degrees: number | undefined): number {
  const d = degrees ?? 0;
  return ((d % 360) + 360) % 360;
}

export function sideVector(side: PinSide): Point {
  switch (side) {
    case 'left':
      return { x: -1, y: 0 };
    case 'right':
      return { x: 1, y: 0 };
    case 'top':
      return { x: 0, y: -1 };
    case 'bottom':
      return { x: 0, y: 1 };
  }
}

/** Rotate a cardinal side direction and snap to the nearest cardinal side. */
export function rotateSide(side: PinSide, degrees: number | undefined): PinSide {
  const v = sideVector(side);
  const rotated = rotatePoint(v, { x: 0, y: 0 }, degrees ?? 0);
  if (Math.abs(rotated.x) >= Math.abs(rotated.y)) {
    return rotated.x >= 0 ? 'right' : 'left';
  }
  return rotated.y >= 0 ? 'bottom' : 'top';
}

export function getPinWorldPosition(
  component: CanvasComponent,
  spec: ComponentSpec,
  pinId: string
): Point | null {
  const pin = spec.pinDefs?.[pinId] ?? (spec.pinPositions?.[pinId] ? { ...spec.pinPositions[pinId] } : null);
  if (!pin) return null;
  const local: Point = { x: component.x + pin.x, y: component.y + pin.y };
  return rotatePoint(local, { x: component.x, y: component.y }, component.rotation ?? 0);
}

export function getPinEscapePoint(
  component: CanvasComponent,
  spec: ComponentSpec,
  pinId: string,
  distance: number
): Point | null {
  const pin = spec.pinDefs?.[pinId];
  const pos = getPinWorldPosition(component, spec, pinId);
  if (!pin || !pos) return null;
  const side = rotateSide(pin.side, component.rotation);
  const dir = sideVector(side);
  return { x: pos.x + dir.x * distance, y: pos.y + dir.y * distance };
}

export function getPinEscapeSide(
  component: CanvasComponent,
  spec: ComponentSpec,
  pinId: string
): PinSide | null {
  const pin = spec.pinDefs?.[pinId];
  if (!pin) return null;
  return rotateSide(pin.side, component.rotation);
}

/** Axis-aligned bounds of the rotated component body in world coordinates. */
export function getBodyWorldRect(component: CanvasComponent, spec: ComponentSpec): BodyRect {
  const body = spec.body ?? {
    minX: -spec.width / 2,
    minY: -spec.height / 2,
    maxX: spec.width / 2,
    maxY: spec.height / 2,
  };
  const center = { x: component.x, y: component.y };
  const corners: Point[] = [
    { x: component.x + body.minX, y: component.y + body.minY },
    { x: component.x + body.maxX, y: component.y + body.minY },
    { x: component.x + body.maxX, y: component.y + body.maxY },
    { x: component.x + body.minX, y: component.y + body.maxY },
  ].map((p) => rotatePoint(p, center, component.rotation ?? 0));
  return {
    minX: Math.min(...corners.map((c) => c.x)),
    minY: Math.min(...corners.map((c) => c.y)),
    maxX: Math.max(...corners.map((c) => c.x)),
    maxY: Math.max(...corners.map((c) => c.y)),
  };
}

export function inflateRect(rect: BodyRect, amount: number): BodyRect {
  return {
    minX: rect.minX - amount,
    minY: rect.minY - amount,
    maxX: rect.maxX + amount,
    maxY: rect.maxY + amount,
  };
}

export function pointStrictlyInsideRect(point: Point, rect: BodyRect, eps = 1e-6): boolean {
  return (
    point.x > rect.minX + eps &&
    point.x < rect.maxX - eps &&
    point.y > rect.minY + eps &&
    point.y < rect.maxY - eps
  );
}
