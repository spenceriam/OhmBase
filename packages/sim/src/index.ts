// @ohmbase/sim — simulation core.
//
// Two engines behind one interface:
//  - AVR8js (avr8js.ts): runs the REAL compiled .hex cycle-accurately on an emulated ATmega328P.
//    Digital behavior matches real silicon. Needs a .hex from a compile service (compile.ts).
//  - Lightweight (lightweight.ts): an APPROXIMATE model derived from the netlist, for when no
//    compile service is configured. Must be labeled approximate — it is not silicon-accurate.
export const SIM_VERSION = '0.6.0';

export * from './types';
export { lightweightEngine, firmwareToSimState, inputPins } from './lightweight';
export { ArduinoRunner, runArduinoFirmware, parseIntelHex, AVR8JS_AVAILABLE } from './avr8js';
export type { FirmwareState } from './avr8js';
export { httpCompileService, isAvrBoard, FQBN } from './compile';
export type { CompileService, CompileResult } from './compile';
