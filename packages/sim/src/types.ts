import type { Netlist } from '@ohmbase/netlist';

export interface SimInputs {
  /** Refs of momentary parts currently pressed (e.g. buttons). */
  pressedRefs: string[];
  /** Elapsed sim time in ms (drives time-based behavior like blink). */
  timeMs: number;
}

export interface SimState {
  /** Part refs whose LEDs are lit. */
  ledLit: string[];
  /** Part refs currently pressed. */
  pressed: string[];
  /** Board pin → logic HIGH/LOW. */
  pinHigh: Record<string, boolean>;
  /** Serial monitor lines. */
  serial: string[];
}

/**
 * A simulation engine driven by the netlist. The lightweight engine derives behavior directly from
 * the netlist + firmware contract (the credible v1 minimum). An AVR8js engine that executes the
 * compiled firmware can replace it behind this same interface (see avr8js.ts).
 */
export interface SimEngine {
  id: string;
  evaluate(netlist: Netlist, inputs: SimInputs): SimState;
}
