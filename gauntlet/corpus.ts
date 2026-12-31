/**
 * Gauntlet reference corpus.
 *
 * Each case is a canonical circuit whose netlist is modelled on a real
 * reference design from Tinkercad Circuits / Arduino examples / Flux.ai
 * Arduino templates. The expected netlist is expressed with our library's
 * component types and canonical pin names, and is checked by netlist
 * isomorphism (instance ids may differ, resistor/button pins are symmetric,
 * Arduino ground pins are electrically equivalent).
 *
 * `fixtureResponses` simulate raw LLM output for offline deterministic runs:
 * messy aliases, missing colours, and (for traffic-light) an invented pin on
 * the first attempt that must be caught by validation and repaired.
 */

export interface ExpectedConnection {
  from: { componentId: string; pin: string };
  to: { componentId: string; pin: string };
}

export interface GauntletCase {
  id: string;
  title: string;
  source: string;
  referenceUrl: string;
  prompt: string;
  expected: {
    components: Array<{ id: string; type: string }>;
    connections: ExpectedConnection[];
  };
  /** Exact canonical pins that must appear in the final schematic. */
  requiredPins?: string[];
  /** Expected logic-level simulation outcome. */
  simulation?: { pinStates?: Record<string, string>; buttonStates?: Record<string, string>; litLeds?: number };
  fixtureResponses: string[];
}

const resp = (value: unknown) => JSON.stringify(value);

export const GAUNTLET_CASES: GauntletCase[] = [
  {
    id: 'blink-led',
    title: 'Blink LED on pin 13',
    source: 'Tinkercad Circuits — Blinking LED starter (Arduino built-in Blink example)',
    referenceUrl: 'https://docs.arduino.cc/built-in-examples/basics/Blink/',
    prompt:
      'Arduino Uno blinking an LED on pin 13: connect digital pin 13 through a 220 ohm resistor to the LED anode, and connect the LED cathode to ground.',
    expected: {
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    },
    simulation: { pinStates: { D13: 'HIGH' }, litLeds: 1 },
    fixtureResponses: [
      resp({
        components: [
          { id: 'U1', type: 'arduino_uno', properties: {} },
          { id: 'R1', type: 'resistor', properties: { value: '220Ω' } },
          { id: 'LED1', type: 'led', properties: { color: '#DC3545' } },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'U1', pin: '13' }, to: { componentId: 'R1', pin: '1' }, color: 'blue' },
          { id: 'w2', from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'A' } },
          { id: 'w3', from: { componentId: 'LED1', pin: 'K' }, to: { componentId: 'U1', pin: 'GND' } },
        ],
      }),
    ],
  },
  {
    id: 'button-led',
    title: 'Button on D2 controlling LED on D13 (external pull-down)',
    source: 'Tinkercad Circuits — Pushbutton + LED tutorial; Arduino Button example',
    referenceUrl: 'https://docs.arduino.cc/built-in-examples/digital/Button/',
    prompt:
      'Arduino Uno with a pushbutton on pin 2 controlling an LED on pin 13. Wire 5V to button pin 1, button pin 2 to digital pin 2 and to a 10k ohm pull-down resistor to ground. Wire pin 13 through a 220 ohm resistor to the LED anode and the LED cathode to ground.',
    expected: {
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'BTN1', type: 'button' },
        { id: 'R1', type: 'resistor' },
        { id: 'R2', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: '5V' }, to: { componentId: 'BTN1', pin: '1' } },
        { from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'U1', pin: 'D2' } },
        { from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'R2', pin: 'pin1' } },
        { from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    },
    simulation: { pinStates: { D13: 'HIGH' }, litLeds: 1 },
    fixtureResponses: [
      resp({
        components: [
          { id: 'U1', type: 'boards/arduino_uno' },
          { id: 'BTN1', type: 'push_button' },
          { id: 'R1', type: 'resistor_current_limiting', properties: { value: '220Ω' } },
          { id: 'R2', type: 'resistor_pulldown', properties: { value: '10kΩ' } },
          { id: 'LED1', type: 'led_standard' },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'U1', pin: 'VCC' }, to: { componentId: 'BTN1', pin: 'pin1' } },
          { id: 'w2', from: { componentId: 'BTN1', pin: 'pin2' }, to: { componentId: 'U1', pin: '2' } },
          { id: 'w3', from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'R2', pin: 'left' } },
          { id: 'w4', from: { componentId: 'R2', pin: 'right' }, to: { componentId: 'U1', pin: 'gnd1' } },
          { id: 'w5', from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'p1' } },
          { id: 'w6', from: { componentId: 'R1', pin: 'p2' }, to: { componentId: 'LED1', pin: 'positive' } },
          { id: 'w7', from: { componentId: 'LED1', pin: 'negative' }, to: { componentId: 'U1', pin: 'GND' } },
        ],
      }),
    ],
  },
  {
    id: 'pot-dimmer',
    title: 'Potentiometer on A0 dimming LED on D9',
    source: 'Tinkercad Circuits — Potentiometer + LED; Arduino AnalogReadSerial / Fade examples',
    referenceUrl: 'https://docs.arduino.cc/built-in-examples/basics/Fade/',
    prompt:
      'Arduino Uno with a potentiometer controlling LED brightness: potentiometer VCC to 5V, potentiometer GND to ground, wiper to analog pin A0. Connect digital pin 9 through a 220 ohm resistor to the LED anode and the LED cathode to ground.',
    expected: {
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'POT1', type: 'potentiometer' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: '5V' }, to: { componentId: 'POT1', pin: 'VCC' } },
        { from: { componentId: 'POT1', pin: 'GND' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'POT1', pin: 'WIPER' }, to: { componentId: 'U1', pin: 'A0' } },
        { from: { componentId: 'U1', pin: 'D9' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    },
    simulation: { pinStates: { D9: 'HIGH' }, litLeds: 1 },
    fixtureResponses: [
      resp({
        components: [
          { id: 'U1', type: 'arduino_uno' },
          { id: 'POT1', type: 'potentiometer_linear' },
          { id: 'R1', type: 'resistor' },
          { id: 'LED1', type: 'led' },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'U1', pin: '+5V' }, to: { componentId: 'POT1', pin: 'vcc' } },
          { id: 'w2', from: { componentId: 'POT1', pin: 'gnd' }, to: { componentId: 'U1', pin: 'GROUND' } },
          { id: 'w3', from: { componentId: 'POT1', pin: 'out' }, to: { componentId: 'U1', pin: 'a0' } },
          { id: 'w4', from: { componentId: 'U1', pin: '9' }, to: { componentId: 'R1', pin: '1' } },
          { id: 'w5', from: { componentId: 'R1', pin: '2' }, to: { componentId: 'LED1', pin: 'a' } },
          { id: 'w6', from: { componentId: 'LED1', pin: 'k' }, to: { componentId: 'U1', pin: 'GND' } },
        ],
      }),
    ],
  },
  {
    id: 'traffic-light',
    title: 'Three-LED traffic light (repair-loop test)',
    source: 'Tinkercad Circuits — Traffic Light project; Flux.ai Arduino LED array templates',
    referenceUrl: 'https://www.tinkercad.com/circuits',
    prompt:
      'Arduino Uno traffic light with three LEDs: red LED on pin 11, yellow LED on pin 10, green LED on pin 9. Each LED must have its own 220 ohm series resistor from the Arduino pin to the LED anode, and each LED cathode connects to ground.',
    expected: {
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'R2', type: 'resistor' },
        { id: 'R3', type: 'resistor' },
        { id: 'LED1', type: 'led' },
        { id: 'LED2', type: 'led' },
        { id: 'LED3', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D11' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'U1', pin: 'D10' }, to: { componentId: 'R2', pin: 'pin1' } },
        { from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'LED2', pin: 'anode' } },
        { from: { componentId: 'LED2', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'U1', pin: 'D9' }, to: { componentId: 'R3', pin: 'pin1' } },
        { from: { componentId: 'R3', pin: 'pin2' }, to: { componentId: 'LED3', pin: 'anode' } },
        { from: { componentId: 'LED3', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    },
    simulation: { pinStates: { D11: 'HIGH' }, litLeds: 1 },
    fixtureResponses: [
      // Attempt 1: invents a non-existent "GND5" pin -> validator must reject it
      resp({
        components: [
          { id: 'U1', type: 'arduino_uno' },
          { id: 'R1', type: 'resistor' },
          { id: 'R2', type: 'resistor' },
          { id: 'R3', type: 'resistor' },
          { id: 'LED1', type: 'led' },
          { id: 'LED2', type: 'led' },
          { id: 'LED3', type: 'led' },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'U1', pin: 'D11' }, to: { componentId: 'R1', pin: 'pin1' } },
          { id: 'w2', from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
          { id: 'w3', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND5' } },
          { id: 'w4', from: { componentId: 'U1', pin: 'D10' }, to: { componentId: 'R2', pin: 'pin1' } },
          { id: 'w5', from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'LED2', pin: 'anode' } },
          { id: 'w6', from: { componentId: 'LED2', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
          { id: 'w7', from: { componentId: 'U1', pin: 'D9' }, to: { componentId: 'R3', pin: 'pin1' } },
          { id: 'w8', from: { componentId: 'R3', pin: 'pin2' }, to: { componentId: 'LED3', pin: 'anode' } },
          { id: 'w9', from: { componentId: 'LED3', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        ],
      }),
      // Attempt 2 (after repair prompt): fixed
      resp({
        components: [
          { id: 'U1', type: 'arduino_uno' },
          { id: 'R1', type: 'resistor' },
          { id: 'R2', type: 'resistor' },
          { id: 'R3', type: 'resistor' },
          { id: 'LED1', type: 'led', properties: { color: '#DC3545' } },
          { id: 'LED2', type: 'led', properties: { color: '#FFC107' } },
          { id: 'LED3', type: 'led', properties: { color: '#28A745' } },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'U1', pin: 'D11' }, to: { componentId: 'R1', pin: 'pin1' } },
          { id: 'w2', from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
          { id: 'w3', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
          { id: 'w4', from: { componentId: 'U1', pin: 'D10' }, to: { componentId: 'R2', pin: 'pin1' } },
          { id: 'w5', from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'LED2', pin: 'anode' } },
          { id: 'w6', from: { componentId: 'LED2', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
          { id: 'w7', from: { componentId: 'U1', pin: 'D9' }, to: { componentId: 'R3', pin: 'pin1' } },
          { id: 'w8', from: { componentId: 'R3', pin: 'pin2' }, to: { componentId: 'LED3', pin: 'anode' } },
          { id: 'w9', from: { componentId: 'LED3', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        ],
      }),
    ],
  },
  {
    id: 'battery-led',
    title: '9V battery + resistor + LED (no microcontroller)',
    source: 'Tinkercad Circuits — Basic LED circuit; Fritzing breadboard LED example',
    referenceUrl: 'https://www.tinkercad.com/circuits',
    prompt:
      'A simple LED circuit without an Arduino: 9V battery positive terminal to a 220 ohm resistor pin 1, resistor pin 2 to the LED anode, and LED cathode back to the battery negative terminal.',
    expected: {
      components: [
        { id: 'B1', type: 'battery_9v' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'B1', pin: 'positive' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'B1', pin: 'negative' } },
      ],
    },
    simulation: { litLeds: 1 },
    fixtureResponses: [
      resp({
        components: [
          { id: 'B1', type: 'battery' },
          { id: 'R1', type: 'resistor' },
          { id: 'LED1', type: 'led' },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'B1', pin: '+' }, to: { componentId: 'R1', pin: '1' } },
          { id: 'w2', from: { componentId: 'R1', pin: '2' }, to: { componentId: 'LED1', pin: 'anode' } },
          { id: 'w3', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'B1', pin: '-' } },
        ],
      }),
    ],
  },
  {
    id: 'dual-grounds',
    title: 'Two LEDs using distinct left-side ground pins (GND_1, GND_2)',
    source: 'Tinkercad Circuits — Two-LED project; verifies ground-pin preservation',
    referenceUrl: 'https://www.tinkercad.com/circuits',
    prompt:
      'Arduino Uno with two LEDs: LED1 on digital pin 7 through a 220 ohm resistor to GND_1, and LED2 on digital pin 8 through a 220 ohm resistor to GND_2. Use the exact left-side ground pins GND_1 and GND_2.',
    expected: {
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'R2', type: 'resistor' },
        { id: 'LED1', type: 'led' },
        { id: 'LED2', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D7' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND_1' } },
        { from: { componentId: 'U1', pin: 'D8' }, to: { componentId: 'R2', pin: 'pin1' } },
        { from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'LED2', pin: 'anode' } },
        { from: { componentId: 'LED2', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND_2' } },
      ],
    },
    requiredPins: ['U1:GND_1', 'U1:GND_2'],
    simulation: { pinStates: { D7: 'HIGH' }, litLeds: 1 },
    fixtureResponses: [
      resp({
        components: [
          { id: 'U1', type: 'arduino_uno' },
          { id: 'R1', type: 'resistor' },
          { id: 'R2', type: 'resistor' },
          { id: 'LED1', type: 'led' },
          { id: 'LED2', type: 'led' },
        ],
        connections: [
          { id: 'w1', from: { componentId: 'U1', pin: '7' }, to: { componentId: 'R1', pin: 'pin1' } },
          { id: 'w2', from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
          { id: 'w3', from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND1' } },
          { id: 'w4', from: { componentId: 'U1', pin: '8' }, to: { componentId: 'R2', pin: 'pin1' } },
          { id: 'w5', from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'LED2', pin: 'anode' } },
          { id: 'w6', from: { componentId: 'LED2', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND2' } },
        ],
      }),
    ],
  },
];
