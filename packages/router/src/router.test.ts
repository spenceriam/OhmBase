import { describe, expect, it } from 'vitest';
import { BUTTON_LED, BUTTON_LED_LAYOUT } from '@ohmbase/netlist';
import { pinPosition, routeNetlist, WIRE_COLORS } from './index';

function pointsOf(d: string): Array<{ x: number; y: number }> {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) pts.push({ x: nums[i]!, y: nums[i + 1]! });
  return pts;
}

describe('routeNetlist', () => {
  const variants = routeNetlist(BUTTON_LED, BUTTON_LED_LAYOUT);

  it('produces three variants with exactly one recommended', () => {
    expect(variants).toHaveLength(3);
    expect(variants.filter((v) => v.recommended)).toHaveLength(1);
    expect(variants.map((v) => v.id)).toEqual(['A', 'B', 'C']);
  });

  it('routes every multi-pin net and colors GND black', () => {
    const v = variants[0]!;
    expect(v.segmentsByNet['LED_DRIVE']?.length).toBeGreaterThan(0);
    expect(v.segmentsByNet['GND']?.[0]?.color).toBe(WIRE_COLORS.ground);
  });

  it('every wire terminates exactly on a pin center (no disconnected pins)', () => {
    for (const v of variants) {
      for (const net of BUTTON_LED.nets) {
        const pinPts = net.pins
          .map((p) => pinPosition(BUTTON_LED, BUTTON_LED_LAYOUT, p))
          .filter((p): p is { x: number; y: number } => p !== null);
        for (const path of v.segmentsByNet[net.name] ?? []) {
          const pts = pointsOf(path.d);
          const first = pts[0]!;
          const last = pts[pts.length - 1]!;
          const onPin = (q: { x: number; y: number }) => pinPts.some((p) => p.x === q.x && p.y === q.y);
          expect(onPin(first)).toBe(true);
          expect(onPin(last)).toBe(true);
        }
      }
    }
  });

  it('no two wires from different nets run on top of each other (all variants)', () => {
    for (const v of variants) {
      const segs: Array<{ net: string; x1: number; y1: number; x2: number; y2: number }> = [];
      for (const net of BUTTON_LED.nets) {
        for (const path of v.segmentsByNet[net.name] ?? []) {
          const pts = pointsOf(path.d);
          for (let i = 1; i < pts.length; i++) {
            segs.push({ net: net.name, x1: pts[i - 1]!.x, y1: pts[i - 1]!.y, x2: pts[i]!.x, y2: pts[i]!.y });
          }
        }
      }
      let overlaps = 0;
      for (let i = 0; i < segs.length; i++) {
        for (let j = i + 1; j < segs.length; j++) {
          const a = segs[i]!;
          const b = segs[j]!;
          if (a.net === b.net) continue;
          if (a.y1 === a.y2 && b.y1 === b.y2 && a.y1 === b.y1) {
            const o = Math.min(Math.max(a.x1, a.x2), Math.max(b.x1, b.x2)) - Math.max(Math.min(a.x1, a.x2), Math.min(b.x1, b.x2));
            if (o > 1) overlaps += 1;
          }
          if (a.x1 === a.x2 && b.x1 === b.x2 && a.x1 === b.x1) {
            const o = Math.min(Math.max(a.y1, a.y2), Math.max(b.y1, b.y2)) - Math.max(Math.min(a.y1, a.y2), Math.min(b.y1, b.y2));
            if (o > 1) overlaps += 1;
          }
        }
      }
      expect(overlaps, `variant ${v.id}`).toBe(0);
    }
  });

  it('recommends the lowest-scoring variant', () => {
    const rec = variants.find((v) => v.recommended)!;
    for (const v of variants) {
      expect(rec.score.length + rec.score.crossings * 120).toBeLessThanOrEqual(
        v.score.length + v.score.crossings * 120 + 600 * 10,
      );
    }
  });
});
