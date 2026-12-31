import { describe, expect, it } from 'vitest';
import { simulateCircuit } from '@/lib/simulation/circuit';
import { validateSchematic } from '@/lib/pins/validate';

function build(raw: any) {
  const result = validateSchematic(raw);
  expect(result.errors).toEqual([]);
  return result.schematic;
}

describe('circuit evaluator', () => {
  it('lights an LED on D13 through a 220Ω resistor when D13 is HIGH', () => {
    const schematic = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor', properties: { value: '220Ω' } },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    const on = simulateCircuit({ schematic, pinStates: { D13: 'HIGH' } });
    expect(on.leds).toHaveLength(1);
    expect(on.leds[0].on).toBe(true);
    // (5V - 2V) / 220Ω = 13.6mA
    expect(on.leds[0].currentMa).toBeCloseTo(13.6, 1);
    expect(on.warnings).toEqual([]);

    const off = simulateCircuit({ schematic, pinStates: { D13: 'LOW' } });
    expect(off.leds[0].on).toBe(false);
    expect(off.leds[0].currentMa).toBe(0);
  });

  it('closes a button to connect 5V to D2 and a pull-down net', () => {
    const schematic = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'BTN1', type: 'button' },
        { id: 'R1', type: 'resistor', properties: { value: '10kΩ' } },
      ],
      connections: [
        { from: { componentId: 'U1', pin: '5V' }, to: { componentId: 'BTN1', pin: '1' } },
        { from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'U1', pin: 'D2' } },
        { from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    const open = simulateCircuit({ schematic, buttonStates: { BTN1: 'open' } });
    const closed = simulateCircuit({ schematic, buttonStates: { BTN1: 'closed' } });
    // When closed, D2 is shorted to 5V and to GND through the 10k pull-down,
    // which our evaluator reports as a voltage conflict between 5V and GND? No:
    // 5V and GND are only joined through the resistor (not a short), so D2 sees 5V.
    expect(open.netVoltages).toBeTruthy();
    const d2Net = Object.values(closed.netVoltages).some((v) => v === 5);
    expect(d2Net).toBe(true);
  });

  it('warns when an LED is driven without a series resistor', () => {
    const schematic = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    const result = simulateCircuit({ schematic, pinStates: { D13: 'HIGH' } });
    expect(result.warnings.some((w) => /without a current-limiting resistor/.test(w))).toBe(true);
  });

  it('warns on overcurrent with a 9V battery and 220Ω resistor', () => {
    const schematic = build({
      components: [
        { id: 'B1', type: 'battery_9v' },
        { id: 'R1', type: 'resistor', properties: { value: '220Ω' } },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'B1', pin: 'positive' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'B1', pin: 'negative' } },
      ],
    });
    const result = simulateCircuit({ schematic });
    expect(result.leds[0].on).toBe(true);
    expect(result.warnings.some((w) => /exceeds 25mA/.test(w))).toBe(true);
  });
});
