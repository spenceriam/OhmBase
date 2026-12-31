import { describe, expect, it } from 'vitest';
import {
  getBodyWorldRect,
  getPinEscapeSide,
  getPinWorldPosition,
  rotatePoint,
  rotateSide,
} from '@/lib/geometry/transform';
import { componentLibrary } from '@/lib/component-library';
import type { CanvasComponent } from '@/lib/types';

const spec = componentLibrary.boards.arduino_uno;

function uno(rotation: number): CanvasComponent {
  return {
    instanceId: 'U1',
    libraryComponentId: 'boards/arduino_uno',
    x: 100,
    y: 100,
    width: spec.width,
    height: spec.height,
    name: spec.name,
    rotation,
  };
}

describe('rotation geometry', () => {
  it('rotates points clockwise in screen coordinates', () => {
    expect(rotatePoint({ x: 10, y: 0 }, { x: 0, y: 0 }, 90)).toEqual({
      x: expect.closeTo(0, 6),
      y: expect.closeTo(10, 6),
    });
  });

  it('applies component rotation to pin world positions', () => {
    // D13 is local (100, -180). Rotated 90° around (100,100): local offset (100,-180) -> (180,100)
    const pin = getPinWorldPosition(uno(90), spec, 'D13');
    expect(pin!.x).toBeCloseTo(100 + 180, 5);
    expect(pin!.y).toBeCloseTo(100 + 100, 5);
    // Rotation 0 is untransformed
    const pin0 = getPinWorldPosition(uno(0), spec, 'D13');
    expect(pin0).toEqual({ x: 200, y: -80 });
  });

  it('rotates pin escape sides', () => {
    expect(rotateSide('right', 0)).toBe('right');
    expect(rotateSide('right', 90)).toBe('bottom');
    expect(rotateSide('right', 180)).toBe('left');
    expect(rotateSide('right', 270)).toBe('top');
    expect(getPinEscapeSide(uno(90), spec, 'D13')).toBe('bottom');
  });

  it('computes rotated body bounds', () => {
    const rect = getBodyWorldRect(uno(90), spec);
    // body is 180 wide x 460 tall -> rotated is 460 wide x 180 tall
    expect(rect.maxX - rect.minX).toBeCloseTo(460, 5);
    expect(rect.maxY - rect.minY).toBeCloseTo(180, 5);
  });
});
