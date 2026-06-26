import { describe, expect, it } from 'vitest';
import { applyDiff, emptyNetlist, equipotentialGroups } from './index';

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
