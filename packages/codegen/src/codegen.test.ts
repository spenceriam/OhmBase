import { describe, expect, it } from 'vitest';
import { BUTTON_LED, NETLIST_SCHEMA } from '@ohmbase/netlist';
import type { Netlist } from '@ohmbase/netlist';
import { codeToString, generateCode } from './index';

const BUZZER: Netlist = {
  schema: NETLIST_SCHEMA,
  board: 'arduino_uno_r3',
  intent: 'Sound a buzzer when a button is pressed',
  parts: [
    { ref: 'SW1', lib: 'button_6mm' },
    { ref: 'BZ1', lib: 'buzzer' },
  ],
  nets: [
    { name: 'BTN', pins: ['UNO.D2', 'SW1.1'] },
    { name: 'BUZZ', pins: ['UNO.D8', 'BZ1.pos'] },
    { name: 'GND', pins: ['SW1.2', 'BZ1.neg', 'UNO.GND'] },
  ],
  firmware_contract: { pins: { D2: 'INPUT_PULLUP', D8: 'OUTPUT' } },
};

describe('generateCode', () => {
  const code = codeToString(generateCode(BUTTON_LED));

  it('declares pins named after the connected parts', () => {
    expect(code).toContain('const int LED1 = 13;');
    expect(code).toContain('const int SW1 = 2;');
  });

  it('emits pinMode from the firmware contract', () => {
    expect(code).toContain('pinMode(LED1, OUTPUT);');
    expect(code).toContain('pinMode(SW1, INPUT_PULLUP);');
  });

  it('drives the LED from the button (INPUT_PULLUP is active-low)', () => {
    expect(code).toContain('if (digitalRead(SW1) == LOW)');
    expect(code).toContain('digitalWrite(LED1, HIGH);');
    expect(code).toContain('digitalWrite(LED1, LOW);');
  });
});

describe('generateCode — buzzer', () => {
  const code = codeToString(generateCode(BUZZER));
  it('uses tone()/noTone() for a piezo buzzer', () => {
    expect(code).toContain('tone(BZ1, 1000);');
    expect(code).toContain('noTone(BZ1);');
  });
});
