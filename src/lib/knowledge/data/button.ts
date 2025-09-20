/**
 * Button and Switch Component Specifications
 * Tactile switches, push buttons, and toggle switches for Arduino projects
 * 
 * Sources:
 * - Adafruit Learning System: Button tutorials and specifications
 * - SparkFun Tutorials: Switch and button guides
 * - Manufacturer datasheets: Omron, Alps, C&K switches
 * - Arduino official documentation: Digital input tutorials
 * - Switch bounce characteristics from multiple technical sources
 */

import { ComponentSpec } from '../schema';

export const BUTTON_TACTILE: ComponentSpec = {
  id: 'button_tactile',
  name: 'Tactile Push Button',
  aliases: ['push button', 'tactile switch', 'momentary button', 'tact switch'],
  category: 'electromechanical',
  subtype: 'button',
  description: 'Momentary tactile switch for user input in Arduino projects',
  
  properties: [
    {
      name: 'Operating Force',
      value: { min: 1.6, max: 4.0, unit: 'N', typical: 2.5 },
      unit: 'N',
      description: 'Force required to actuate the switch'
    },
    {
      name: 'Contact Resistance',
      value: { min: 10, max: 100, unit: 'mΩ', typical: 50 },
      unit: 'mΩ',
      description: 'Resistance when contacts are closed'
    },
    {
      name: 'Bounce Time',
      value: { min: 1, max: 20, unit: 'ms', typical: 5 },
      unit: 'ms',
      description: 'Contact bounce duration requiring debouncing'
    },
    {
      name: 'Mechanical Life',
      value: { min: 100000, max: 1000000, unit: 'cycles', typical: 500000 },
      unit: 'cycles',
      description: 'Number of actuations before failure'
    },
    {
      name: 'Contact Rating',
      value: { min: 12, max: 50, unit: 'mA', typical: 50 },
      unit: 'mA',
      description: 'Maximum switching current at 5V DC'
    }
  ],
  
  standardValues: [
    '6x6mm tactile (through-hole)',
    '12x12mm tactile (through-hole)', 
    '6x6mm tactile (SMD)',
    '4-pin configuration',
    '2-pin configuration'
  ],
  
  pinGuidance: {
    required: ['digital', 'ground'],
    preferred: ['digital'],
    notes: [
      'Connect one terminal to digital input pin',
      'Connect other terminal to ground for active-low configuration',
      'Requires pull-up resistor (10kΩ typical) to 5V',
      'Arduino internal pull-up can be used: pinMode(pin, INPUT_PULLUP)',
      'Debouncing required in software due to contact bounce'
    ],
    requiresPullResistor: 'up'
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Contact bounce can cause multiple false readings',
      'Exceeding contact rating may damage switch contacts'
    ],
    precautions: [
      'Always implement software debouncing',
      'Use appropriate pull-up resistor value',
      'Do not exceed maximum switching current',
      'Consider mechanical wear in high-usage applications'
    ],
    maxRatings: {
      voltage: { min: 0, max: 50, unit: 'V' },
      current: { min: 0, max: 50, unit: 'mA' },
      temperature: { min: -25, max: 70, unit: '°C' }
    }
  },
  
  applications: [
    'User input controls',
    'Menu navigation',
    'Reset buttons',
    'Mode selection',
    'Interrupt triggers',
    'Simple on/off controls'
  ],
  
  relatedComponents: ['resistor_pullup', 'led_standard', 'capacitor'],
  
  arduinoUseCases: [
    {
      description: 'Basic button input with external pull-up',
      circuit: 'Button between pin 2 and GND, 10kΩ resistor from pin 2 to 5V',
      code: `int buttonState = digitalRead(2);
if (buttonState == LOW) {
  // Button is pressed
  digitalWrite(13, HIGH);
}`
    },
    {
      description: 'Button input with internal pull-up',
      circuit: 'Button between pin 2 and GND only',
      code: `pinMode(2, INPUT_PULLUP);
int buttonState = digitalRead(2);
if (buttonState == LOW) {
  // Button is pressed (active low)
}`
    },
    {
      description: 'Debounced button with state change detection',
      circuit: 'Button with pull-up resistor',
      code: `// Simple debouncing
int lastButtonState = HIGH;
int buttonState;
unsigned long lastDebounceTime = 0;
unsigned long debounceDelay = 50;

int reading = digitalRead(2);
if (reading != lastButtonState) {
  lastDebounceTime = millis();
}

if ((millis() - lastDebounceTime) > debounceDelay) {
  if (reading != buttonState) {
    buttonState = reading;
    if (buttonState == LOW) {
      // Button press detected
    }
  }
}`
    }
  ],
  
  notes: [
    'Contact bounce typically lasts 1-20ms and requires software debouncing',
    'Pull-up resistor prevents floating input when button is not pressed',
    '10kΩ is standard pull-up value - balances power consumption and noise immunity',
    'Internal pull-ups (~20kΩ-50kΩ) are convenient but less predictable',
    '4-pin tactile switches have two pairs of internally connected pins'
  ],
  
  packages: ['6x6mm through-hole', '12x12mm through-hole', '6x6mm SMD', '3x6mm SMD'],
  
  symbol: 'BUTTON_SYMBOL'
};

export const SWITCH_TOGGLE: ComponentSpec = {
  id: 'switch_toggle',
  name: 'Toggle Switch',
  aliases: ['toggle switch', 'SPDT switch', 'SPST switch', 'slide switch'],
  category: 'electromechanical',
  subtype: 'switch',
  description: 'Toggle switch for mode selection and circuit switching',
  
  properties: [
    {
      name: 'Contact Rating',
      value: { min: 100, max: 500, unit: 'mA', typical: 300 },
      unit: 'mA',
      description: 'Maximum switching current at rated voltage'
    },
    {
      name: 'Contact Resistance',
      value: { min: 10, max: 50, unit: 'mΩ', typical: 30 },
      unit: 'mΩ',
      description: 'Resistance when contacts are closed'
    },
    {
      name: 'Mechanical Life',
      value: { min: 10000, max: 100000, unit: 'cycles', typical: 30000 },
      unit: 'cycles',
      description: 'Number of switching operations before failure'
    }
  ],
  
  standardValues: [
    'SPST (Single Pole Single Throw)',
    'SPDT (Single Pole Double Throw)', 
    'DPDT (Double Pole Double Throw)',
    'Slide switch',
    'Rocker switch',
    'Mini toggle switch'
  ],
  
  pinGuidance: {
    required: ['digital', 'power', 'ground'],
    notes: [
      'SPST: Simple on/off switching between two points',
      'SPDT: Select between two different circuits or signals',
      'Connect common terminal to signal source',
      'Connect switched terminals to different circuits or pull-up/pull-down',
      'No debouncing typically required due to mechanical design'
    ]
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Do not exceed contact current rating',
      'Switching inductive loads may cause arcing'
    ],
    precautions: [
      'Use appropriate contact rating for application',
      'Consider flyback diodes for inductive loads',
      'Ensure proper mechanical mounting'
    ],
    maxRatings: {
      voltage: { min: 0, max: 125, unit: 'V' },
      current: { min: 0, max: 500, unit: 'mA' },
      temperature: { min: -25, max: 85, unit: '°C' }
    }
  },
  
  applications: [
    'Power on/off switching',
    'Mode selection',
    'Circuit path selection',
    'Signal routing',
    'Feature enable/disable'
  ],
  
  relatedComponents: ['resistor_pullup', 'led_standard'],
  
  arduinoUseCases: [
    {
      description: 'SPST power switching',
      circuit: 'Switch in series with power supply to circuit',
      code: `// Hardware switching - no code needed`
    },
    {
      description: 'SPDT mode selection',
      circuit: 'Common to signal, positions to 5V and GND through resistors',
      code: `int mode = digitalRead(modePin);
if (mode == HIGH) {
  // Mode A
} else {
  // Mode B
}`
    }
  ],
  
  notes: [
    'Toggle switches maintain their position until manually changed',
    'SPDT switches are useful for selecting between two operating modes',
    'Generally do not require debouncing due to stable mechanical action',
    'Consider current rating when switching power to circuits'
  ],
  
  packages: ['Through-hole toggle', 'Slide switch', 'SMD slide switch', 'Rocker switch']
};
