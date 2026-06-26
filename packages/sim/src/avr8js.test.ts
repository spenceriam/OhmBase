import { describe, expect, it } from 'vitest';
import { parseIntelHex, runArduinoFirmware } from './avr8js';

describe('AVR8js executes real ATmega328P firmware', () => {
  it('runs hand-assembled machine code and drives D13 (PB5) high', () => {
    // Real ATmega328P instructions (not a heuristic — actual opcodes the chip executes):
    //   sbi 0x04, 5   DDRB  |= 1<<5  (set D13 as output)   -> 0x9A25
    //   sbi 0x05, 5   PORTB |= 1<<5  (drive D13 high)       -> 0x9A2D
    //   rjmp .-1      loop forever                          -> 0xCFFF
    const program = new Uint16Array([0x9a25, 0x9a2d, 0xcfff]);
    const { pinHigh } = runArduinoFirmware(program, { cycles: 100 });
    expect(pinHigh['D13']).toBe(true);
    expect(pinHigh['D12']).toBe(false);
  });

  it('leaves a pin LOW when firmware only sets it as output', () => {
    //   sbi 0x04, 5   DDRB |= 1<<5  (output, but never driven high) -> 0x9A25
    //   rjmp .-1                                                     -> 0xCFFF
    const program = new Uint16Array([0x9a25, 0xcfff]);
    const { pinHigh } = runArduinoFirmware(program, { cycles: 100 });
    expect(pinHigh['D13']).toBe(false);
  });

  it('parses Intel HEX records into program words', () => {
    // :02000000 2D9A FF (data record carrying bytes 2D 9A at addr 0) then EOF.
    const words = parseIntelHex(':020000002D9A3B\n:00000001FF\n');
    expect(words[0]).toBe(0x9a2d);
  });
});
