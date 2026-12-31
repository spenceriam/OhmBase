import { describe, expect, it } from 'vitest';
import { validateSchematic } from '@/lib/pins/validate';

describe('validateSchematic', () => {
  it('normalizes types and pins and keeps distinct ground pins', () => {
    const result = validateSchematic({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor', properties: { value: '220Ω' } },
        { id: 'LED1', type: 'led_standard' },
      ],
      connections: [
        { id: 'w1', from: { componentId: 'U1', pin: '13' }, to: { componentId: 'R1', pin: '1' } },
        { id: 'w2', from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'A' } },
        { id: 'w3', from: { componentId: 'LED1', pin: 'K' }, to: { componentId: 'U1', pin: 'GND_1' } },
      ],
    });

    expect(result.errors).toEqual([]);
    expect(result.schematic.components.map((c) => c.type)).toEqual([
      'boards/arduino_uno',
      'passive/resistor',
      'output/led',
    ]);
    expect(result.schematic.connections.map((c) => [c.from.pin, c.to.pin])).toEqual([
      ['D13', 'pin1'],
      ['pin2', 'anode'],
      ['cathode', 'GND_1'],
    ]);
    // wire colors assigned from pin electrical types
    expect(result.schematic.connections[0].color).toBe('#2563EB');
    expect(result.schematic.connections[2].color).toBe('#1F2937');
  });

  it('drops connections with invented pins and reports an error', () => {
    const result = validateSchematic({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { id: 'w1', from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'LED1', pin: 'anode' } },
        { id: 'w2', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND5' } },
      ],
    });
    expect(result.schematic.connections).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatch(/GND5/);
  });

  it('drops unknown component types and dangling connections', () => {
    const result = validateSchematic({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'X1', type: 'mystery_widget' },
      ],
      connections: [
        { id: 'w1', from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'X1', pin: '1' } },
      ],
    });
    expect(result.schematic.components).toHaveLength(1);
    expect(result.schematic.connections).toHaveLength(0);
    expect(result.errors.some((e) => /mystery_widget/.test(e))).toBe(true);
  });

  it('flags power-to-ground shorts as errors', () => {
    const result = validateSchematic({
      components: [{ id: 'U1', type: 'arduino_uno' }],
      connections: [
        { id: 'w1', from: { componentId: 'U1', pin: '5V' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    expect(result.errors.some((e) => /Short circuit/i.test(e))).toBe(true);
  });

  it('warns when an LED has no series resistor and when a button has no pull resistor', () => {
    const result = validateSchematic({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'LED1', type: 'led' },
        { id: 'BTN1', type: 'button' },
      ],
      connections: [
        { id: 'w1', from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'LED1', pin: 'anode' } },
        { id: 'w2', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        { id: 'w3', from: { componentId: 'U1', pin: 'D2' }, to: { componentId: 'BTN1', pin: '2' } },
      ],
    });
    expect(result.errors).toEqual([]);
    expect(result.warnings.some((w) => /LED1 has no series resistor/.test(w))).toBe(true);
    expect(result.warnings.some((w) => /Button BTN1/.test(w))).toBe(true);
  });

  it('accepts a complete blink circuit without warnings', () => {
    const result = validateSchematic({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { id: 'w1', from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { id: 'w2', from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { id: 'w3', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });
});
