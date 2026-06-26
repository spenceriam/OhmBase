// Known-good / known-bad netlists. Each bad fixture trips exactly its rule; these seed the
// AI eval golden set (BUILD_SPEC §9.4).
import { BUTTON_LED } from '@ohmbase/netlist';
import type { Netlist } from '@ohmbase/netlist';

export const VALID: Netlist = BUTTON_LED;

/** ERC-01: references a pin that does not exist on the board. */
export const BAD_PIN: Netlist = {
  ...BUTTON_LED,
  nets: [...BUTTON_LED.nets, { name: 'BOGUS', pins: ['UNO.D99', 'R1.1'] }],
};

/** ERC-02: 5V wired straight to GND. */
export const SHORT: Netlist = {
  ...BUTTON_LED,
  parts: [],
  nets: [{ name: 'SHORT', pins: ['UNO.5V', 'UNO.GND'] }],
  firmware_contract: { pins: {} },
};

/** ERC-03: LED anode driven directly from D13 with no series resistor. */
export const LED_NO_RESISTOR: Netlist = {
  ...BUTTON_LED,
  parts: [{ ref: 'LED1', lib: 'led_5mm', value: 'red' }],
  nets: [
    { name: 'LED_DRIVE', pins: ['UNO.D13', 'LED1.anode'] },
    { name: 'GND', pins: ['LED1.cathode', 'UNO.GND'] },
  ],
  firmware_contract: { pins: { D13: 'OUTPUT' } },
};

/** ERC-03: 100Ω resistor → ~30 mA, over the LED's 20 mA rating. */
export const OVER_CURRENT: Netlist = {
  ...BUTTON_LED,
  parts: [
    { ref: 'R1', lib: 'resistor', value: '100ohm' },
    { ref: 'LED1', lib: 'led_5mm', value: 'red' },
  ],
  nets: [
    { name: 'LED_DRIVE', pins: ['UNO.D13', 'R1.1'] },
    { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
    { name: 'GND', pins: ['LED1.cathode', 'UNO.GND'] },
  ],
  firmware_contract: { pins: { D13: 'OUTPUT' } },
};

/** ERC-04: LED installed backwards (anode on ground). */
export const LED_REVERSED: Netlist = {
  ...BUTTON_LED,
  parts: [
    { ref: 'R1', lib: 'resistor', value: '220ohm' },
    { ref: 'LED1', lib: 'led_5mm', value: 'red' },
  ],
  nets: [
    { name: 'DRIVE', pins: ['UNO.D13', 'R1.1'] },
    { name: 'MID', pins: ['R1.2', 'LED1.cathode'] },
    { name: 'GND', pins: ['LED1.anode', 'UNO.GND'] },
  ],
  firmware_contract: { pins: { D13: 'OUTPUT' } },
};

/** ERC-05: a plain INPUT pin with no pull resistor and no driver. */
export const FLOATING_INPUT: Netlist = {
  ...BUTTON_LED,
  parts: [{ ref: 'SW1', lib: 'button_6mm' }],
  nets: [
    { name: 'READ', pins: ['UNO.D2', 'SW1.1'] },
    { name: 'DANGLE', pins: ['SW1.2', 'UNO.D4'] },
  ],
  firmware_contract: { pins: { D2: 'INPUT' } },
};

/** ERC-09: SW1.2 is required but left unconnected. */
export const HALF_WIRED: Netlist = {
  ...BUTTON_LED,
  nets: BUTTON_LED.nets.map((n) => (n.name === 'GND' ? { name: 'GND', pins: ['LED1.cathode', 'UNO.GND'] } : n)),
};

/** ERC-10: INPUT_PULLUP pin switched to 5V instead of GND. */
export const PULLUP_TO_POWER: Netlist = {
  ...BUTTON_LED,
  parts: [{ ref: 'SW1', lib: 'button_6mm' }],
  nets: [
    { name: 'READ', pins: ['UNO.D2', 'SW1.1'] },
    { name: 'PWR', pins: ['SW1.2', 'UNO.5V'] },
  ],
  firmware_contract: { pins: { D2: 'INPUT_PULLUP' } },
};
