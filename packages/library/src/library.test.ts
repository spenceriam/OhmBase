import { describe, expect, it } from 'vitest';
import { BOARDS, PARTS, getBoard } from './index';

describe('library', () => {
  it('has the three v1 boards', () => {
    expect(getBoard('arduino_uno_r3')).toBeTruthy();
    expect(getBoard('arduino_nano')).toBeTruthy();
    expect(getBoard('esp32_devkit')).toBeTruthy();
    expect(Object.keys(BOARDS)).toHaveLength(3);
  });

  it('every part has pins and a cited datasheet source', () => {
    for (const p of Object.values(PARTS)) {
      expect(p.pins.length).toBeGreaterThan(0);
      expect(p.source?.datasheet).toBeTruthy();
    }
  });

  it('includes a buzzer and a capacitor', () => {
    expect(PARTS['buzzer']).toBeTruthy();
    expect(PARTS['capacitor']).toBeTruthy();
  });

  it('ESP32 runs at 3.3 V', () => {
    expect(getBoard('esp32_devkit')?.operatingVoltage).toBe(3.3);
  });
});
