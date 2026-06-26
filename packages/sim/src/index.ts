// @ohmbase/sim — simulation core. Lightweight deterministic engine now; AVR8js behind the same
// interface once a compile service exists (see avr8js.ts).
export const SIM_VERSION = '0.5.0';

export * from './types';
export { lightweightEngine } from './lightweight';
export { AVR8JS_AVAILABLE } from './avr8js';
