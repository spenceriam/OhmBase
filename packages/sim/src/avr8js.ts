// Real ATmega328P firmware execution via AVR8js (the engine Wokwi uses). This runs the ACTUAL
// compiled .hex cycle-accurately, so digital behavior matches real silicon — not a heuristic
// re-implementation. The .hex comes from a compile service (see compile.ts); the analog domain
// (LED current/brightness) is modeled separately from real datasheet values.
import { AVRIOPort, AVRTimer, CPU, PinState, avrInstruction, portBConfig, portDConfig, timer0Config, timer1Config, timer2Config } from 'avr8js';

export const AVR8JS_AVAILABLE = true;
const FLASH_WORDS = 0x4000; // 32 KB

/** Parse an Intel HEX string into a program word array (little-endian). */
export function parseIntelHex(hex: string): Uint16Array {
  const bytes = new Uint8Array(FLASH_WORDS * 2);
  let highest = 0;
  for (const line of hex.split(/\r?\n/)) {
    if (line[0] !== ':') continue;
    const len = parseInt(line.slice(1, 3), 16);
    const addr = parseInt(line.slice(3, 7), 16);
    const type = parseInt(line.slice(7, 9), 16);
    if (type === 1) break; // EOF
    if (type !== 0) continue; // only data records
    for (let i = 0; i < len; i++) {
      const b = parseInt(line.slice(9 + i * 2, 11 + i * 2), 16);
      bytes[addr + i] = b;
      if (addr + i > highest) highest = addr + i;
    }
  }
  const words = new Uint16Array(Math.ceil((highest + 1) / 2));
  for (let i = 0; i < words.length; i++) words[i] = bytes[i * 2] | (bytes[i * 2 + 1] << 8);
  return words;
}

export interface FirmwareState {
  /** Board digital pin (D0..D13) → logic HIGH/LOW, read from the running firmware. */
  pinHigh: Record<string, boolean>;
}

/** A live ATmega328P running compiled firmware. Step it over time and read the real pin states. */
export class ArduinoRunner {
  readonly cpu: CPU;
  private readonly portB: AVRIOPort;
  private readonly portD: AVRIOPort;

  constructor(program: Uint16Array) {
    this.cpu = new CPU(program);
    this.portB = new AVRIOPort(this.cpu, portBConfig);
    this.portD = new AVRIOPort(this.cpu, portDConfig);
    // Timers drive delay()/millis()/tone(); registering them lets time-based sketches run.
    new AVRTimer(this.cpu, timer0Config);
    new AVRTimer(this.cpu, timer1Config);
    new AVRTimer(this.cpu, timer2Config);
  }

  /** Drive an external input pin (e.g. a pressed active-low button pulls its pin LOW). */
  setInputLow(pin: string, low: boolean): void {
    const m = /^D(\d+)$/.exec(pin);
    if (!m) return;
    const n = Number(m[1]);
    const high = !low;
    if (n <= 7) this.portD.setPin(n, high);
    else this.portB.setPin(n - 8, high);
  }

  /** Execute `cycles` CPU cycles of real firmware. */
  run(cycles: number): void {
    const target = this.cpu.cycles + cycles;
    let guard = cycles * 4 + 1000;
    while (this.cpu.cycles < target && guard-- > 0) {
      avrInstruction(this.cpu);
      this.cpu.tick();
    }
  }

  read(): FirmwareState {
    const pinHigh: Record<string, boolean> = {};
    for (let n = 0; n <= 7; n++) pinHigh[`D${n}`] = this.portD.pinState(n) === PinState.High;
    for (let n = 8; n <= 13; n++) pinHigh[`D${n}`] = this.portB.pinState(n - 8) === PinState.High;
    return { pinHigh };
  }
}

/** One-shot helper (used in tests): run a program for some cycles and read the pins. */
export function runArduinoFirmware(program: Uint16Array, opts: { cycles?: number; lowInputs?: string[] } = {}): FirmwareState {
  const runner = new ArduinoRunner(program);
  for (const p of opts.lowInputs ?? []) runner.setInputLow(p, true);
  runner.run(opts.cycles ?? 200_000);
  return runner.read();
}
