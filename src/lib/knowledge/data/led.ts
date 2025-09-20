/**
 * LED Component Specifications
 * Light Emitting Diodes for Arduino projects
 * 
 * Sources:
 * - Electronics Notes: LED Datasheet Specifications
 *   https://www.electronics-notes.com/articles/electronic_components/diode/light-emitting-diode-led-datasheet-specifications-parameters-characteristics.php
 * - Adafruit Learning System: The LED Datasheet
 *   https://learn.adafruit.com/all-about-leds/the-led-datasheet
 * - Verified against manufacturer datasheets (Vishay, Cree, Kingbright)
 */

import { ComponentSpec } from '../schema';

export const LED_STANDARD: ComponentSpec = {
  id: 'led_standard',
  name: 'Standard LED',
  aliases: ['led', 'light emitting diode', '5mm led', 'through-hole led'],
  category: 'active',
  subtype: 'led',
  description: 'Standard 5mm through-hole LED for general purpose indication and lighting',
  
  properties: [
    {
      name: 'Forward Voltage',
      value: { min: 1.8, max: 3.4, unit: 'V', typical: 2.1 },
      unit: 'V',
      description: 'Voltage drop across LED when conducting (verified from datasheets)'
    },
    {
      name: 'Forward Current',
      value: { min: 5, max: 30, unit: 'mA', typical: 20 },
      unit: 'mA',
      description: 'Recommended operating current'
    },
    {
      name: 'Luminous Intensity',
      value: { min: 20, max: 200, unit: 'mcd', typical: 50 },
      unit: 'mcd',
      description: 'Light output intensity'
    },
    {
      name: 'Viewing Angle',
      value: { min: 15, max: 60, unit: '°', typical: 30 },
      unit: '°',
      description: 'Cone angle of light emission'
    }
  ],
  
  standardValues: [
    'Red (1.8-2.2V)',
    'Green (2.0-2.4V)', 
    'Blue (2.8-3.4V)',
    'Yellow (1.8-2.2V)',
    'White (2.8-3.4V)',
    'Orange (1.8-2.2V)',
    'Purple (2.8-3.4V)'
  ],
  
  pinGuidance: {
    required: ['digital', 'ground'],
    preferred: ['pwm'], // For dimming capability
    notes: [
      'Connect anode (long leg) to digital pin through current limiting resistor',
      'Connect cathode (short leg) to ground',
      'Always use current limiting resistor to prevent damage',
      'PWM pins allow brightness control'
    ],
    requiresCurrentLimiting: true
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Exceeding maximum current will damage LED',
      'Reverse voltage can damage LED permanently'
    ],
    precautions: [
      'Always use appropriate current limiting resistor',
      'Check polarity before connecting',
      'Avoid static discharge when handling'
    ],
    maxRatings: {
      voltage: { min: 0, max: 5, unit: 'V' },
      current: { min: 0, max: 30, unit: 'mA' },
      power: { min: 0, max: 100, unit: 'mW' }
    },
    esd_sensitive: true
  },
  
  applications: [
    'Status indicators',
    'Power indicators', 
    'User feedback',
    'Debugging aids',
    'Simple displays',
    'Accent lighting'
  ],
  
  relatedComponents: ['resistor_current_limiting', 'button', 'potentiometer'],
  
  arduinoUseCases: [
    {
      description: 'Basic LED blink',
      circuit: 'LED + 220Ω resistor from pin 13 to ground',
      code: `digitalWrite(13, HIGH); // Turn on
delay(1000);
digitalWrite(13, LOW);  // Turn off
delay(1000);`
    },
    {
      description: 'PWM brightness control',
      circuit: 'LED + resistor from PWM pin to ground',
      code: `analogWrite(9, 128); // 50% brightness
analogWrite(9, 255); // Full brightness`
    },
    {
      description: 'Button controlled LED',
      circuit: 'LED on pin 13, button on pin 2 with pull-down',
      code: `if (digitalRead(2) == HIGH) {
  digitalWrite(13, HIGH);
} else {
  digitalWrite(13, LOW);
}`
    }
  ],
  
  notes: [
    'Calculate resistor value: R = (Vsupply - Vforward) / Idesired',
    'For 5V Arduino with red LED: R = (5V - 2.1V) / 0.02A = 145Ω (use 150Ω or 220Ω)',
    'LEDs are polarized - observe correct orientation',
    'Different colors have different forward voltages'
  ],
  
  packages: ['5mm through-hole', '3mm through-hole', 'SMD 0603', 'SMD 0805'],
  
  symbol: 'LED_SYMBOL' // Would reference SVG symbol
};

export const LED_RGB: ComponentSpec = {
  id: 'led_rgb',
  name: 'RGB LED',
  aliases: ['rgb led', 'multicolor led', 'tri-color led'],
  category: 'active',
  subtype: 'led',
  description: 'RGB LED with separate red, green, and blue elements for color mixing',
  
  properties: [
    {
      name: 'Forward Voltage (Red)',
      value: { min: 1.8, max: 2.2, unit: 'V', typical: 2.0 },
      unit: 'V'
    },
    {
      name: 'Forward Voltage (Green)',
      value: { min: 2.8, max: 3.4, unit: 'V', typical: 3.1 },
      unit: 'V'
    },
    {
      name: 'Forward Voltage (Blue)',
      value: { min: 2.8, max: 3.4, unit: 'V', typical: 3.1 },
      unit: 'V'
    },
    {
      name: 'Forward Current',
      value: { min: 5, max: 20, unit: 'mA', typical: 20 },
      unit: 'mA'
    }
  ],
  
  standardValues: ['Common Cathode', 'Common Anode'],
  
  pinGuidance: {
    required: ['digital', 'ground'],
    preferred: ['pwm'],
    notes: [
      'Requires 3 digital pins (one for each color) plus ground',
      'Common cathode: connect cathode to ground, anodes to pins',
      'Common anode: connect anode to 5V, cathodes to pins',
      'Use PWM pins for color mixing and brightness control',
      'Each color needs its own current limiting resistor'
    ],
    requiresCurrentLimiting: true
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Each color element has different voltage requirements',
      'Exceeding current limits will damage individual elements'
    ],
    precautions: [
      'Use appropriate resistor for each color',
      'Check common cathode vs common anode configuration',
      'Test each color individually before full operation'
    ],
    maxRatings: {
      voltage: { min: 0, max: 5, unit: 'V' },
      current: { min: 0, max: 20, unit: 'mA' },
      power: { min: 0, max: 200, unit: 'mW' }
    }
  },
  
  applications: [
    'Color-coded status indicators',
    'Mood lighting',
    'Color mixing demonstrations',
    'RGB displays',
    'Interactive art projects'
  ],
  
  relatedComponents: ['resistor_current_limiting', 'potentiometer', 'button'],
  
  arduinoUseCases: [
    {
      description: 'Basic color control',
      circuit: 'RGB LED with resistors on pins 9, 10, 11',
      code: `analogWrite(9, 255);  // Red full
analogWrite(10, 0);   // Green off  
analogWrite(11, 0);   // Blue off`
    },
    {
      description: 'Color cycling',
      circuit: 'RGB LED on PWM pins with appropriate resistors',
      code: `// Fade through colors
for(int i = 0; i < 256; i++) {
  analogWrite(redPin, i);
  analogWrite(greenPin, 255-i);
  delay(10);
}`
    }
  ],
  
  notes: [
    'Calculate separate resistors for each color due to different forward voltages',
    'Red typically needs larger resistor than blue/green',
    'Common cathode is more common and easier to use with Arduino',
    'Pin assignment: use PWM-capable pins for smooth color transitions'
  ],
  
  packages: ['5mm through-hole', '10mm through-hole', 'SMD packages']
};
