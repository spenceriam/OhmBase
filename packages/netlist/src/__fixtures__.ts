// Shared test fixture: the canonical button→LED circuit (BUILD_SPEC §11.1).
// Uses the schema literal (not the imported const) to avoid a re-export init cycle in the bundler.
import type { Layout, Netlist } from './index';

export const BUTTON_LED: Netlist = {
  schema: 'ohmbase.netlist/1',
  board: 'arduino_uno_r3',
  intent: 'Push button lights an LED while held',
  parts: [
    { ref: 'R1', lib: 'resistor', value: '220ohm' },
    { ref: 'LED1', lib: 'led_5mm', value: 'red' },
    { ref: 'SW1', lib: 'button_6mm' },
  ],
  nets: [
    { name: 'LED_DRIVE', pins: ['UNO.D13', 'R1.1'] },
    { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
    { name: 'GND', pins: ['LED1.cathode', 'SW1.2', 'UNO.GND'] },
    { name: 'BTN_READ', pins: ['SW1.1', 'UNO.D2'] },
  ],
  firmware_contract: { pins: { D13: 'OUTPUT', D2: 'INPUT_PULLUP' } },
};

export const BUTTON_LED_LAYOUT: Layout = {
  placements: [
    { ref: 'UNO', x: 60, y: 120, rotation: 0 },
    { ref: 'R1', x: 520, y: 170, rotation: 0 },
    { ref: 'LED1', x: 660, y: 170, rotation: 0 },
    { ref: 'SW1', x: 520, y: 360, rotation: 0 },
  ],
  protectedWires: [],
};
