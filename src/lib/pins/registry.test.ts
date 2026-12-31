import { describe, expect, it } from 'vitest';
import { componentLibrary } from '@/lib/component-library';
import { getSpecByType, listLibraryTypes, normalizePin } from '@/lib/pins/registry';
import type { ComponentSpec } from '@/lib/types';

function extractSvgPinPositions(svg: string): Record<string, { x: number; y: number }> {
  const out: Record<string, { x: number; y: number }> = {};
  const circles = svg.match(/<circle[^>]*data-pin="[^"]+"[^>]*>/g) ?? [];
  for (const tag of circles) {
    const pin = /data-pin="([^"]+)"/.exec(tag)?.[1];
    const cx = /cx="([^"]+)"/.exec(tag)?.[1];
    const cy = /cy="([^"]+)"/.exec(tag)?.[1];
    if (pin && cx !== undefined && cy !== undefined) {
      out[pin] = { x: parseFloat(cx), y: parseFloat(cy) };
    }
  }
  return out;
}

describe('canonical pin registry', () => {
  it('derives pinPositions from pinDefs for every component', () => {
    for (const entry of listLibraryTypes()) {
      const defs = Object.values(entry.spec.pinDefs);
      expect(defs.length).toBeGreaterThan(0);
      for (const def of defs) {
        expect(entry.spec.pinPositions[def.id]).toEqual({ x: def.x, y: def.y });
      }
    }
  });

  it('renders SVG pin markers at exactly the pinDef coordinates', () => {
    for (const entry of listLibraryTypes()) {
      const spec = entry.spec as ComponentSpec;
      if (typeof spec.svg !== 'function') continue;
      const svg = spec.svg({ x: 0, y: 0, id: 'test', color: '#f00', value: '220Ω' });
      const svgPins = extractSvgPinPositions(svg);
      for (const def of Object.values(spec.pinDefs)) {
        const rendered = svgPins[def.id];
        expect(rendered, `${entry.fullType} is missing SVG marker for ${def.id}`).toBeTruthy();
        expect(rendered, `${entry.fullType}:${def.id} SVG marker drifted from pinDef`).toEqual({
          x: def.x,
          y: def.y,
        });
      }
    }
  });

  it('normalizes Arduino pins without collapsing distinct ground pins', () => {
    const uno = componentLibrary.boards.arduino_uno;
    expect(normalizePin(uno, '13')).toBe('D13');
    expect(normalizePin(uno, 'd13')).toBe('D13');
    expect(normalizePin(uno, 'A0')).toBe('A0');
    expect(normalizePin(uno, 'a0')).toBe('A0');
    expect(normalizePin(uno, 'GND')).toBe('GND');
    expect(normalizePin(uno, 'GND1')).toBe('GND_1');
    expect(normalizePin(uno, 'GND_1')).toBe('GND_1');
    expect(normalizePin(uno, 'GND2')).toBe('GND_2');
    expect(normalizePin(uno, 'GND_2')).toBe('GND_2');
    expect(normalizePin(uno, 'GROUND')).toBe('GND');
    expect(normalizePin(uno, '+5V')).toBe('5V');
    expect(normalizePin(uno, 'VCC')).toBe('5V');
    expect(normalizePin(uno, '3V3')).toBe('3.3V');
    expect(normalizePin(uno, 'GND5')).toBeNull();
    expect(normalizePin(uno, 'D14')).toBeNull();
    expect(normalizePin(uno, 'A9')).toBeNull();
  });

  it('normalizes component pin aliases', () => {
    const led = componentLibrary.output.led;
    expect(normalizePin(led, 'A')).toBe('anode');
    expect(normalizePin(led, 'K')).toBe('cathode');
    expect(normalizePin(led, 'positive')).toBe('anode');
    expect(normalizePin(led, 'negative')).toBe('cathode');
    const res = componentLibrary.passive.resistor;
    expect(normalizePin(res, '1')).toBe('pin1');
    expect(normalizePin(res, 'right')).toBe('pin2');
    const btn = componentLibrary.input.button;
    expect(normalizePin(btn, 'pin1')).toBe('1');
    expect(normalizePin(btn, '2')).toBe('2');
  });

  it('resolves component type aliases', () => {
    expect(getSpecByType('arduino_uno')?.fullType).toBe('boards/arduino_uno');
    expect(getSpecByType('boards/arduino_uno')?.fullType).toBe('boards/arduino_uno');
    expect(getSpecByType('arduino_uno_r3')?.fullType).toBe('boards/arduino_uno');
    expect(getSpecByType('led_standard')?.fullType).toBe('output/led');
    expect(getSpecByType('output/led')?.fullType).toBe('output/led');
    expect(getSpecByType('resistor_current_limiting')?.fullType).toBe('passive/resistor');
    expect(getSpecByType('nonsense_part')).toBeNull();
  });
});
