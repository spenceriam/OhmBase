import { BUTTON_LED, NETLIST_SCHEMA } from '@ohmbase/netlist';
import type { Netlist, ProjectDocument } from '@ohmbase/netlist';
import { autoLayout } from '../canvas/autoLayout';

const BLINK: Netlist = {
  schema: NETLIST_SCHEMA,
  board: 'arduino_uno_r3',
  intent: 'Blink an LED on pin 13 every second',
  parts: [
    { ref: 'R1', lib: 'resistor', value: '220ohm' },
    { ref: 'LED1', lib: 'led_5mm', value: 'red' },
  ],
  nets: [
    { name: 'LED_DRIVE', pins: ['UNO.D13', 'R1.1'] },
    { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
    { name: 'GND', pins: ['LED1.cathode', 'UNO.GND'] },
  ],
  firmware_contract: { pins: { D13: 'OUTPUT' } },
};

const DOORBELL: Netlist = {
  schema: NETLIST_SCHEMA,
  board: 'arduino_uno_r3',
  intent: 'Sound a buzzer when a button is pressed',
  parts: [
    { ref: 'SW1', lib: 'button_6mm' },
    { ref: 'BZ1', lib: 'buzzer' },
  ],
  nets: [
    { name: 'BTN_READ', pins: ['UNO.D2', 'SW1.1'] },
    { name: 'BUZZ', pins: ['UNO.D8', 'BZ1.pos'] },
    { name: 'GND', pins: ['SW1.2', 'BZ1.neg', 'UNO.GND'] },
  ],
  firmware_contract: { pins: { D2: 'INPUT_PULLUP', D8: 'OUTPUT' } },
};

function template(name: string, netlist: Netlist): ProjectDocument {
  return { id: `tpl-${name}`, name, board: netlist.board, netlist, layout: autoLayout(netlist), code: '', history: [], createdAt: 0, modifiedAt: 0 };
}

export interface Starter {
  name: string;
  summary: string;
  template: ProjectDocument;
}

export const STARTERS: Starter[] = [
  { name: 'Workbench status lamp', summary: 'Button lights an LED while held', template: template('Workbench status lamp', BUTTON_LED) },
  { name: 'Blinking beacon', summary: 'An LED blinks once a second', template: template('Blinking beacon', BLINK) },
  { name: 'Doorbell', summary: 'Button sounds a piezo buzzer', template: template('Doorbell', DOORBELL) },
];

export function cloneStarter(s: Starter): ProjectDocument {
  const c = globalThis.crypto;
  const id = c && 'randomUUID' in c ? c.randomUUID() : `p_${Date.now().toString(36)}`;
  const now = Date.now();
  return { ...s.template, id, createdAt: now, modifiedAt: now };
}
