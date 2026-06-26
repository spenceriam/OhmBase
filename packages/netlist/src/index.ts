// @ohmbase/netlist — the shared spine. Framework-free: no React, no DOM.
// The netlist is the ONLY artifact the AI model produces. It carries connectivity,
// never geometry. Layout (positions) and routes (wire paths) are owned by the app/router.

/** Schema identifier stamped on every netlist document. */
export const NETLIST_SCHEMA = 'ohmbase.netlist/1' as const;

/** Boards supported by v1. Each maps to a board capability definition in @ohmbase/library. */
export type Board = 'arduino_uno_r3' | 'arduino_nano' | 'esp32_devkit';

/** A part instance in the circuit. `lib` references a part id in the curated library. */
export interface NetlistPart {
  /** Reference designator, e.g. "R1", "LED1", "SW1". Unique within a netlist. */
  ref: string;
  /** Library part id, e.g. "resistor", "led_5mm", "button_6mm". */
  lib: string;
  /** Optional selected value, e.g. "220ohm", "red". */
  value?: string;
}

/** An electrical net: a set of pins that are all connected together. */
export interface Net {
  /** Human-meaningful net name, e.g. "GND", "LED_DRIVE". */
  name: string;
  /** Fully-qualified pin references, e.g. "UNO.D13", "R1.1", "LED1.anode". */
  pins: string[];
}

export type PinMode = 'OUTPUT' | 'INPUT' | 'INPUT_PULLUP' | 'INPUT_PULLDOWN';

/** Declares how firmware configures the board's pins — cross-checked against wiring (ERC-10). */
export interface FirmwareContract {
  pins: Record<string, PinMode>;
}

/** The complete connectivity document. Geometry-free by construction. */
export interface Netlist {
  schema: typeof NETLIST_SCHEMA;
  board: Board;
  /** One-line statement of what the circuit is meant to do. */
  intent: string;
  parts: NetlistPart[];
  nets: Net[];
  firmware_contract: FirmwareContract;
}

/** A structured change to a netlist — also the exact shape the AI model emits. */
export interface NetlistDiff {
  add_parts?: NetlistPart[];
  remove_parts?: string[];
  add_nets?: Net[];
  remove_nets?: string[];
  modify_nets?: Net[];
  set_values?: Record<string, string>;
  firmware_patch?: Partial<FirmwareContract['pins']>;
}

export function emptyNetlist(board: Board, intent = ''): Netlist {
  return {
    schema: NETLIST_SCHEMA,
    board,
    intent,
    parts: [],
    nets: [],
    firmware_contract: { pins: {} },
  };
}

export * from './project';
export * from './graph';
export * from './diff';
export * from './__fixtures__';
