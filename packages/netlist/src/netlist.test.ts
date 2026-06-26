import { describe, expect, it } from 'vitest';
import { applyDiff, emptyNetlist, equipotentialGroups, removePart } from './index';
import { BUTTON_LED } from './__fixtures__';

describe('applyDiff', () => {
  it('adds parts, nets, and firmware patches', () => {
    const out = applyDiff(emptyNetlist('arduino_uno_r3'), {
      add_parts: [{ ref: 'R1', lib: 'resistor' }],
      add_nets: [{ name: 'N', pins: ['UNO.D13', 'R1.1'] }],
      firmware_patch: { D13: 'OUTPUT' },
    });
    expect(out.parts).toHaveLength(1);
    expect(out.nets).toHaveLength(1);
    expect(out.firmware_contract.pins['D13']).toBe('OUTPUT');
  });

  it('removes parts and sets values', () => {
    const base = applyDiff(emptyNetlist('arduino_uno_r3'), {
      add_parts: [
        { ref: 'R1', lib: 'resistor', value: '220ohm' },
        { ref: 'R2', lib: 'resistor' },
      ],
    });
    const out = applyDiff(base, { remove_parts: ['R2'], set_values: { R1: '1kohm' } });
    expect(out.parts).toHaveLength(1);
    expect(out.parts[0]?.value).toBe('1kohm');
  });
});

describe('drag-to-place + delete (canvas parity)', () => {
  it('dropping a loose part adds it without touching nets', () => {
    const out = applyDiff(BUTTON_LED, { add_parts: [{ ref: 'LED2', lib: 'led_5mm', value: 'green' }] });
    expect(out.parts).toHaveLength(BUTTON_LED.parts.length + 1);
    expect(out.parts.find((p) => p.ref === 'LED2')?.value).toBe('green');
    expect(out.nets).toHaveLength(BUTTON_LED.nets.length); // a fresh part is unwired
  });

  it('deleting a part prunes its pins from nets and drops nets that fall below two pins', () => {
    const out = removePart(BUTTON_LED, 'R1');
    expect(out.parts.some((p) => p.ref === 'R1')).toBe(false);
    // LED_DRIVE [UNO.D13, R1.1] → [UNO.D13] → dropped; LED_A [R1.2, LED1.anode] → [LED1.anode] → dropped
    expect(out.nets.find((n) => n.name === 'LED_DRIVE')).toBeUndefined();
    expect(out.nets.find((n) => n.name === 'LED_A')).toBeUndefined();
    // GND has no R1 pins → untouched
    expect(out.nets.find((n) => n.name === 'GND')?.pins).toHaveLength(3);
    // no remaining net references R1
    expect(out.nets.flatMap((n) => n.pins).some((p) => p.startsWith('R1.'))).toBe(false);
  });

  it('adding then deleting a loose part round-trips the part list', () => {
    const added = applyDiff(BUTTON_LED, { add_parts: [{ ref: 'C1', lib: 'capacitor', value: '100nF' }] });
    const removed = removePart(added, 'C1');
    expect(removed.parts.map((p) => p.ref).sort()).toEqual(BUTTON_LED.parts.map((p) => p.ref).sort());
    expect(removed.nets).toHaveLength(BUTTON_LED.nets.length);
  });
});

describe('equipotentialGroups', () => {
  it('merges nets that share a pin', () => {
    const nl = { ...emptyNetlist('arduino_uno_r3'), nets: [
      { name: 'a', pins: ['X.1', 'Y.1'] },
      { name: 'b', pins: ['Y.1', 'Z.1'] },
    ] };
    const groups = equipotentialGroups(nl);
    expect(groups).toHaveLength(1);
    expect([...(groups[0] ?? [])].sort()).toEqual(['X.1', 'Y.1', 'Z.1']);
  });
});
