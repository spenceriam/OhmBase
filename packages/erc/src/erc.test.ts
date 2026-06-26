import { describe, expect, it } from 'vitest';
import { NETLIST_SCHEMA, emptyNetlist } from '@ohmbase/netlist';
import type { NetlistDiff } from '@ohmbase/netlist';
import { generateChecked, runErc } from './index';
import type { ErcReport } from './index';
import * as F from './__fixtures__';

const rulesIn = (r: ErcReport) => new Set(r.findings.map((f) => f.rule));

describe('runErc — known-good', () => {
  it('passes the valid button→LED circuit with no errors', () => {
    const r = runErc(F.VALID);
    expect(r.pass).toBe(true);
    expect(r.findings.filter((f) => f.severity === 'error')).toHaveLength(0);
  });
});

describe('runErc — known-bad (each trips its rule)', () => {
  it('ERC-01: hallucinated pin', () => {
    const r = runErc(F.BAD_PIN);
    expect(r.pass).toBe(false);
    expect(rulesIn(r).has('ERC-01')).toBe(true);
  });
  it('ERC-02: supply↔ground short', () => {
    expect(rulesIn(runErc(F.SHORT)).has('ERC-02')).toBe(true);
  });
  it('ERC-03: missing series resistor', () => {
    const r = runErc(F.LED_NO_RESISTOR);
    expect(r.findings.some((f) => f.machine.code === 'NO_SERIES_RESISTANCE')).toBe(true);
  });
  it('ERC-03: over-current', () => {
    expect(runErc(F.OVER_CURRENT).findings.some((f) => f.machine.code === 'OVER_CURRENT')).toBe(true);
  });
  it('ERC-04: reversed LED', () => {
    expect(rulesIn(runErc(F.LED_REVERSED)).has('ERC-04')).toBe(true);
  });
  it('ERC-05: floating input', () => {
    expect(rulesIn(runErc(F.FLOATING_INPUT)).has('ERC-05')).toBe(true);
  });
  it('ERC-09: unconnected required pin', () => {
    expect(rulesIn(runErc(F.HALF_WIRED)).has('ERC-09')).toBe(true);
  });
  it('ERC-10: INPUT_PULLUP wired to power', () => {
    expect(rulesIn(runErc(F.PULLUP_TO_POWER)).has('ERC-10')).toBe(true);
  });

  it('every finding carries machine + human output', () => {
    for (const f of runErc(F.LED_NO_RESISTOR).findings) {
      expect(f.machine.code).toBeTruthy();
      expect(f.human.length).toBeGreaterThan(0);
    }
  });
});

describe('generateChecked — the gate', () => {
  const base = emptyNetlist('arduino_uno_r3', 'Push button lights an LED');

  const badDiff: NetlistDiff = {
    add_parts: [{ ref: 'LED1', lib: 'led_5mm', value: 'red' }],
    add_nets: [
      { name: 'D', pins: ['UNO.D13', 'LED1.anode'] },
      { name: 'G', pins: ['LED1.cathode', 'UNO.GND'] },
    ],
    firmware_patch: { D13: 'OUTPUT' },
  };
  const goodDiff: NetlistDiff = {
    add_parts: [
      { ref: 'R1', lib: 'resistor', value: '220ohm' },
      { ref: 'LED1', lib: 'led_5mm', value: 'red' },
    ],
    add_nets: [
      { name: 'LED_DRIVE', pins: ['UNO.D13', 'R1.1'] },
      { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
      { name: 'GND', pins: ['LED1.cathode', 'UNO.GND'] },
    ],
    firmware_patch: { D13: 'OUTPUT' },
  };

  it('retries after an ERC failure, then passes', async () => {
    let calls = 0;
    const result = await generateChecked(base, (prevErrors) => {
      calls += 1;
      // First attempt fails (no resistor); the machine error guides the retry.
      if (calls === 1) {
        expect(prevErrors).toHaveLength(0);
        return badDiff;
      }
      expect(prevErrors.some((e) => e.machine.code === 'NO_SERIES_RESISTANCE')).toBe(true);
      return goodDiff;
    });
    expect(result.ok).toBe(true);
    expect(result.attempts).toBe(2);
  });

  it('never returns an unchecked circuit (gives up after the cap)', async () => {
    const result = await generateChecked(base, () => badDiff, 3);
    expect(result.ok).toBe(false);
    expect(result.attempts).toBe(3);
  });

  it('schema constant is stable', () => {
    expect(NETLIST_SCHEMA).toBe('ohmbase.netlist/1');
  });
});
