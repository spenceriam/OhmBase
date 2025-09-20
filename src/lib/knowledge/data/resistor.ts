/**
 * Resistor Component Specifications
 * Fixed and variable resistors for Arduino projects
 * 
 * Sources:
 * - IEC 60063 Standard: Preferred number series for resistor values (E-series)
 * - Manufacturer datasheets: Vishay, KOA, Panasonic, Yageo
 * - Verified against multiple educational sources and industry standards
 */

import { ComponentSpec } from '../schema';

export const RESISTOR_FIXED: ComponentSpec = {
  id: 'resistor_fixed',
  name: 'Fixed Resistor',
  aliases: ['resistor', 'carbon film resistor', 'metal film resistor'],
  category: 'passive',
  subtype: 'resistor',
  description: 'Fixed value resistor for current limiting, voltage division, and pull-up/pull-down applications',
  
  properties: [
    {
      name: 'Resistance',
      value: { min: 1, max: 10000000, unit: 'Ω', typical: 10000 },
      unit: 'Ω',
      description: 'Resistance value in ohms'
    },
    {
      name: 'Power Rating',
      value: { min: 0.125, max: 2, unit: 'W', typical: 0.25 },
      unit: 'W',
      description: 'Maximum power dissipation'
    },
    {
      name: 'Tolerance',
      value: { min: 1, max: 20, unit: '%', typical: 5 },
      unit: '%',
      description: 'Resistance accuracy tolerance'
    },
    {
      name: 'Temperature Coefficient',
      value: { min: 50, max: 500, unit: 'ppm/°C', typical: 100 },
      unit: 'ppm/°C',
      description: 'Resistance change per degree Celsius'
    }
  ],
  
  standardValues: [
    // E12 series (10% tolerance)
    '1.0Ω', '1.2Ω', '1.5Ω', '1.8Ω', '2.2Ω', '2.7Ω', '3.3Ω', '3.9Ω', '4.7Ω', '5.6Ω', '6.8Ω', '8.2Ω',
    '10Ω', '12Ω', '15Ω', '18Ω', '22Ω', '27Ω', '33Ω', '39Ω', '47Ω', '56Ω', '68Ω', '82Ω',
    '100Ω', '120Ω', '150Ω', '180Ω', '220Ω', '270Ω', '330Ω', '390Ω', '470Ω', '560Ω', '680Ω', '820Ω',
    '1kΩ', '1.2kΩ', '1.5kΩ', '1.8kΩ', '2.2kΩ', '2.7kΩ', '3.3kΩ', '3.9kΩ', '4.7kΩ', '5.6kΩ', '6.8kΩ', '8.2kΩ',
    '10kΩ', '12kΩ', '15kΩ', '18kΩ', '22kΩ', '27kΩ', '33kΩ', '39kΩ', '47kΩ', '56kΩ', '68kΩ', '82kΩ',
    '100kΩ', '120kΩ', '150kΩ', '180kΩ', '220kΩ', '270kΩ', '330kΩ', '390kΩ', '470kΩ', '560kΩ', '680kΩ', '820kΩ',
    '1MΩ', '1.2MΩ', '1.5MΩ', '1.8MΩ', '2.2MΩ', '2.7MΩ', '3.3MΩ', '3.9MΩ', '4.7MΩ', '5.6MΩ', '6.8MΩ', '8.2MΩ', '10MΩ'
  ],
  
  pinGuidance: {
    required: ['digital', 'analog'], // Can be used in any circuit
    notes: [
      'Non-polarized - can be connected in either direction',
      'For LED current limiting: R = (Vsupply - VLED) / ILED',
      'For pull-up: typically 10kΩ between pin and 5V',
      'For pull-down: typically 10kΩ between pin and ground',
      'For voltage divider: R1/(R1+R2) * Vin = Vout'
    ]
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Exceeding power rating will cause overheating',
      'High wattage resistors can get very hot during operation'
    ],
    precautions: [
      'Check power dissipation: P = I²R = V²/R',
      'Use appropriate power rating with safety margin',
      'Ensure adequate ventilation for high power applications'
    ],
    maxRatings: {
      voltage: { min: 0, max: 500, unit: 'V' },
      current: { min: 0, max: 2, unit: 'A' },
      power: { min: 0, max: 2, unit: 'W' },
      temperature: { min: -55, max: 155, unit: '°C' }
    }
  },
  
  applications: [
    'Current limiting for LEDs',
    'Pull-up/pull-down resistors for digital inputs',
    'Voltage dividers for analog inputs',
    'Base resistors for transistors',
    'Timing circuits with capacitors',
    'Biasing circuits'
  ],
  
  relatedComponents: ['led_standard', 'button', 'potentiometer', 'capacitor'],
  
  arduinoUseCases: [
    {
      description: 'LED current limiting',
      circuit: '220Ω resistor in series with LED from pin to ground',
      code: `digitalWrite(13, HIGH); // Turn on LED with current limiting`
    },
    {
      description: 'Button pull-down',
      circuit: '10kΩ resistor from button pin to ground',
      code: `int buttonState = digitalRead(2); // Reliable digital reading`
    },
    {
      description: 'Voltage divider for analog input',
      circuit: 'Two resistors creating voltage divider to analog pin',
      code: `int sensorValue = analogRead(A0); // Read divided voltage`
    }
  ],
  
  notes: [
    'Color code: Black=0, Brown=1, Red=2, Orange=3, Yellow=4, Green=5, Blue=6, Violet=7, Gray=8, White=9',
    'Common values for Arduino: 220Ω (LED), 1kΩ (general), 10kΩ (pull-up/down)',
    'Metal film resistors have better tolerance and stability than carbon film',
    'Power rating should be at least 2x calculated power dissipation for safety'
  ],
  
  packages: ['Through-hole (1/4W, 1/2W, 1W)', 'SMD 0603', 'SMD 0805', 'SMD 1206'],
  
  symbol: 'RESISTOR_SYMBOL'
};

export const RESISTOR_CURRENT_LIMITING: ComponentSpec = {
  id: 'resistor_current_limiting',
  name: 'Current Limiting Resistor',
  aliases: ['led resistor', 'series resistor', '220 ohm resistor'],
  category: 'passive',
  subtype: 'resistor',
  description: 'Resistor specifically used to limit current through LEDs and other components',
  
  properties: [
    {
      name: 'Resistance',
      value: { min: 100, max: 1000, unit: 'Ω', typical: 220 },
      unit: 'Ω',
      description: 'Typical values for 5V LED current limiting'
    },
    {
      name: 'Power Rating',
      value: { min: 0.125, max: 0.5, unit: 'W', typical: 0.25 },
      unit: 'W',
      description: 'Sufficient for typical LED applications'
    }
  ],
  
  standardValues: ['100Ω', '150Ω', '220Ω', '330Ω', '470Ω', '680Ω', '1kΩ'],
  
  pinGuidance: {
    required: ['digital'],
    notes: [
      'Connect in series between digital pin and LED anode',
      'Calculate value: R = (5V - LED_Vf) / desired_current',
      'Common values: 220Ω for red/yellow LEDs, 150Ω for blue/white LEDs'
    ],
    requiresCurrentLimiting: false
  },
  
  safety: {
    level: 'low',
    warnings: ['Too small value will damage LED', 'Too large value will make LED dim'],
    precautions: ['Calculate appropriate value for LED type and desired brightness'],
    maxRatings: {
      voltage: { min: 0, max: 50, unit: 'V' },
      current: { min: 0, max: 100, unit: 'mA' },
      power: { min: 0, max: 0.5, unit: 'W' }
    }
  },
  
  applications: [
    'LED current limiting',
    'Protecting digital outputs',
    'Base current limiting for transistors'
  ],
  
  relatedComponents: ['led_standard', 'led_rgb'],
  
  arduinoUseCases: [
    {
      description: 'Standard LED protection',
      circuit: 'Arduino pin -> 220Ω resistor -> LED anode -> LED cathode -> GND',
      code: `digitalWrite(ledPin, HIGH); // Safe LED operation`
    }
  ],
  
  notes: [
    'For 5V Arduino with standard red LED (2.1V, 20mA): R = (5-2.1)/0.02 = 145Ω, use 150Ω or 220Ω',
    'For blue/white LEDs (3.3V): R = (5-3.3)/0.02 = 85Ω, use 100Ω or 150Ω',
    '220Ω is most common general-purpose value for 5V systems'
  ]
};

export const RESISTOR_PULLUP: ComponentSpec = {
  id: 'resistor_pullup',
  name: 'Pull-up Resistor',
  aliases: ['pullup resistor', '10k resistor', 'pull up'],
  category: 'passive',
  subtype: 'resistor',
  description: 'Resistor used to pull digital inputs to a defined high state',
  
  properties: [
    {
      name: 'Resistance',
      value: { min: 1000, max: 100000, unit: 'Ω', typical: 10000 },
      unit: 'Ω',
      description: 'Typical range for pull-up applications'
    }
  ],
  
  standardValues: ['1kΩ', '4.7kΩ', '10kΩ', '47kΩ', '100kΩ'],
  
  pinGuidance: {
    required: ['digital', 'power'],
    notes: [
      'Connect between digital input pin and 5V',
      'Ensures input reads HIGH when switch/button is open',
      '10kΩ is most common value - good balance of current and noise immunity'
    ]
  },
  
  safety: {
    level: 'low',
    warnings: ['Too low value wastes power when input is pulled low'],
    precautions: ['Use 10kΩ as standard unless specific requirements dictate otherwise'],
    maxRatings: {
      voltage: { min: 0, max: 50, unit: 'V' },
      current: { min: 0, max: 5, unit: 'mA' }
    }
  },
  
  applications: [
    'Button/switch inputs',
    'I2C bus pull-ups',
    'Reset pin pull-ups',
    'Open-drain outputs'
  ],
  
  relatedComponents: ['button', 'switch'],
  
  arduinoUseCases: [
    {
      description: 'Button input with pull-up',
      circuit: 'Button between pin and GND, 10kΩ from pin to 5V',
      code: `int buttonState = digitalRead(buttonPin); // HIGH when not pressed`
    },
    {
      description: 'Using internal pull-up',
      circuit: 'Button between pin and GND only',
      code: `pinMode(buttonPin, INPUT_PULLUP); // Arduino internal pull-up`
    }
  ],
  
  notes: [
    'Arduino has internal pull-up resistors (~20kΩ) that can be enabled',
    'External pull-ups provide more predictable behavior',
    'Lower values (1kΩ) provide better noise immunity but use more power',
    'Higher values (100kΩ) save power but are more susceptible to noise'
  ]
};
