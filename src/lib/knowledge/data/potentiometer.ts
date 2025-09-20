/**
 * Potentiometer Component Specifications
 * Variable resistors and rotary encoders for Arduino projects
 * 
 * Sources:
 * - Manufacturer datasheets: Bourns, Alps, Vishay potentiometers
 * - Arduino official documentation: Analog input tutorials
 * - Educational resources: Adafruit and SparkFun potentiometer guides
 * - Technical specifications verified across multiple sources
 */

import { ComponentSpec } from '../schema';

export const POTENTIOMETER_LINEAR: ComponentSpec = {
  id: 'potentiometer_linear',
  name: 'Linear Potentiometer',
  aliases: ['pot', 'variable resistor', 'linear pot', 'rotary potentiometer'],
  category: 'electromechanical',
  subtype: 'potentiometer',
  description: 'Linear taper potentiometer for analog input and voltage division',
  
  properties: [
    {
      name: 'Resistance',
      value: { min: 1000, max: 1000000, unit: 'Ω', typical: 10000 },
      unit: 'Ω',
      description: 'Total resistance between end terminals'
    },
    {
      name: 'Tolerance',
      value: { min: 10, max: 30, unit: '%', typical: 20 },
      unit: '%',
      description: 'Resistance tolerance from nominal value'
    },
    {
      name: 'Power Rating',
      value: { min: 0.1, max: 2.0, unit: 'W', typical: 0.25 },
      unit: 'W',
      description: 'Maximum power dissipation'
    },
    {
      name: 'Linearity',
      value: { min: 0.5, max: 5.0, unit: '%', typical: 2.0 },
      unit: '%',
      description: 'Deviation from ideal linear response'
    },
    {
      name: 'Mechanical Life',
      value: { min: 10000, max: 1000000, unit: 'cycles', typical: 100000 },
      unit: 'cycles',
      description: 'Number of rotations before failure'
    },
    {
      name: 'Rotation Angle',
      value: { min: 270, max: 300, unit: '°', typical: 270 },
      unit: '°',
      description: 'Total mechanical rotation angle'
    }
  ],
  
  standardValues: [
    '1kΩ', '2kΩ', '5kΩ', '10kΩ', '20kΩ', '50kΩ', 
    '100kΩ', '250kΩ', '500kΩ', '1MΩ'
  ],
  
  pinGuidance: {
    required: ['analog', 'power', 'ground'],
    notes: [
      'Connect end terminals between 5V and GND for voltage divider',
      'Connect wiper (middle terminal) to analog input pin',
      'Provides 0V to 5V output proportional to rotation',
      'Linear taper gives uniform voltage change across rotation',
      'Use analog pins (A0-A5) for reading position'
    ]
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Exceeding power rating will damage resistive element',
      'Mechanical wear affects accuracy over time'
    ],
    precautions: [
      'Do not exceed maximum power dissipation',
      'Avoid forcing rotation beyond mechanical stops',
      'Consider environmental sealing for harsh conditions',
      'Use appropriate mounting to prevent mechanical stress'
    ],
    maxRatings: {
      voltage: { min: 0, max: 500, unit: 'V' },
      current: { min: 0, max: 100, unit: 'mA' },
      power: { min: 0, max: 2, unit: 'W' },
      temperature: { min: -55, max: 125, unit: '°C' }
    }
  },
  
  applications: [
    'Analog input controls',
    'Volume controls',
    'Brightness adjustment',
    'Speed controls',
    'Calibration adjustments',
    'User interface controls'
  ],
  
  relatedComponents: ['capacitor', 'led_standard', 'motor_dc'],
  
  arduinoUseCases: [
    {
      description: 'Basic analog input reading',
      circuit: 'Pot between 5V and GND, wiper to A0',
      code: `int potValue = analogRead(A0);
// potValue ranges from 0 to 1023
float voltage = potValue * (5.0 / 1023.0);
Serial.println(voltage);`
    },
    {
      description: 'LED brightness control',
      circuit: 'Pot on A0, LED with resistor on PWM pin 9',
      code: `int potValue = analogRead(A0);
int brightness = map(potValue, 0, 1023, 0, 255);
analogWrite(9, brightness);`
    },
    {
      description: 'Servo position control',
      circuit: 'Pot on A0, servo on pin 9',
      code: `#include <Servo.h>
Servo myServo;

int potValue = analogRead(A0);
int angle = map(potValue, 0, 1023, 0, 180);
myServo.write(angle);`
    }
  ],
  
  notes: [
    'Linear taper provides uniform resistance change across rotation',
    '10kΩ is most common value for Arduino applications',
    'ADC resolution is 10-bit (0-1023) for 5V reference',
    'Use map() function to convert ADC values to desired ranges',
    'Consider adding small capacitor for noise filtering'
  ],
  
  packages: ['Through-hole rotary', 'Panel mount', 'PCB mount', 'Slide potentiometer'],
  
  symbol: 'POTENTIOMETER_SYMBOL'
};

export const POTENTIOMETER_LOGARITHMIC: ComponentSpec = {
  id: 'potentiometer_logarithmic',
  name: 'Logarithmic Potentiometer',
  aliases: ['log pot', 'audio taper pot', 'logarithmic taper'],
  category: 'electromechanical',
  subtype: 'potentiometer',
  description: 'Logarithmic taper potentiometer for audio and exponential control applications',
  
  properties: [
    {
      name: 'Resistance',
      value: { min: 1000, max: 1000000, unit: 'Ω', typical: 10000 },
      unit: 'Ω',
      description: 'Total resistance between end terminals'
    },
    {
      name: 'Tolerance',
      value: { min: 10, max: 30, unit: '%', typical: 20 },
      unit: '%',
      description: 'Resistance tolerance from nominal value'
    },
    {
      name: 'Taper Tolerance',
      value: { min: 10, max: 20, unit: '%', typical: 15 },
      unit: '%',
      description: 'Deviation from ideal logarithmic curve'
    },
    {
      name: 'Power Rating',
      value: { min: 0.1, max: 2.0, unit: 'W', typical: 0.25 },
      unit: 'W',
      description: 'Maximum power dissipation'
    }
  ],
  
  standardValues: [
    '1kΩ (A)', '2kΩ (A)', '5kΩ (A)', '10kΩ (A)', '20kΩ (A)', 
    '50kΩ (A)', '100kΩ (A)', '250kΩ (A)', '500kΩ (A)', '1MΩ (A)'
  ],
  
  pinGuidance: {
    required: ['analog', 'power', 'ground'],
    notes: [
      'Connect end terminals between 5V and GND',
      'Connect wiper to analog input pin',
      'Logarithmic response matches human audio perception',
      'Marked with "A" for Audio taper (logarithmic)',
      'Provides non-linear voltage change across rotation'
    ]
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Same electrical precautions as linear potentiometers',
      'Taper characteristics may not be suitable for all applications'
    ],
    precautions: [
      'Verify taper type matches application requirements',
      'Consider linearization in software if needed',
      'Same mechanical precautions as linear pots'
    ],
    maxRatings: {
      voltage: { min: 0, max: 500, unit: 'V' },
      current: { min: 0, max: 100, unit: 'mA' },
      power: { min: 0, max: 2, unit: 'W' },
      temperature: { min: -55, max: 125, unit: '°C' }
    }
  },
  
  applications: [
    'Audio volume controls',
    'Light dimming (perceived brightness)',
    'Exponential response controls',
    'Audio equipment interfaces',
    'Human-perceived linear adjustments'
  ],
  
  relatedComponents: ['potentiometer_linear', 'capacitor', 'amplifier'],
  
  arduinoUseCases: [
    {
      description: 'Audio-style volume control',
      circuit: 'Log pot between 5V and GND, wiper to A0',
      code: `int potValue = analogRead(A0);
// Apply exponential mapping for perceived linear volume
float volume = pow(potValue / 1023.0, 2.0);
int pwmValue = volume * 255;
analogWrite(audioPin, pwmValue);`
    }
  ],
  
  notes: [
    'Logarithmic taper matches human audio perception',
    'Marked with "A" (Audio) vs "B" (Linear) for identification',
    'May require software linearization for some applications',
    'Most useful for audio and lighting applications',
    'Response curve: small changes at low end, large changes at high end'
  ],
  
  packages: ['Through-hole rotary', 'Panel mount', 'PCB mount']
};
