/**
 * Battery Component Specifications
 * Primary and secondary batteries for Arduino projects
 * 
 * Sources:
 * - Manufacturer specifications: Duracell, Energizer, Panasonic
 * - Battery chemistry datasheets and discharge characteristics
 * - Arduino power supply documentation and requirements
 * - Technical specifications verified across multiple battery manufacturers
 */

import { ComponentSpec } from '../schema';

export const BATTERY_9V_ALKALINE: ComponentSpec = {
  id: 'battery_9v_alkaline',
  name: '9V Alkaline Battery',
  aliases: ['9V battery', 'PP3 battery', 'transistor battery', '9 volt battery'],
  category: 'power',
  subtype: 'battery',
  description: 'Standard 9V alkaline battery for Arduino projects and portable applications',
  
  properties: [
    {
      name: 'Nominal Voltage',
      value: { min: 9.0, max: 9.0, unit: 'V', typical: 9.0 },
      unit: 'V',
      description: 'Rated output voltage when fresh'
    },
    {
      name: 'Fresh Voltage',
      value: { min: 9.3, max: 9.6, unit: 'V', typical: 9.5 },
      unit: 'V',
      description: 'Open circuit voltage when new'
    },
    {
      name: 'End of Life Voltage',
      value: { min: 6.0, max: 7.0, unit: 'V', typical: 6.5 },
      unit: 'V',
      description: 'Voltage when battery is considered depleted'
    },
    {
      name: 'Capacity',
      value: { min: 400, max: 650, unit: 'mAh', typical: 550 },
      unit: 'mAh',
      description: 'Typical capacity at moderate discharge rate'
    },
    {
      name: 'Internal Resistance',
      value: { min: 1.0, max: 4.0, unit: 'Ω', typical: 2.0 },
      unit: 'Ω',
      description: 'Internal resistance when fresh'
    },
    {
      name: 'Maximum Continuous Current',
      value: { min: 100, max: 500, unit: 'mA', typical: 200 },
      unit: 'mA',
      description: 'Recommended maximum continuous discharge current'
    }
  ],
  
  standardValues: [
    'Duracell MN1604',
    'Energizer 522', 
    'Panasonic 6LR61',
    'Generic alkaline 9V',
    'Heavy duty 9V',
    'Ultra/Max performance 9V'
  ],
  
  pinGuidance: {
    required: ['power', 'ground'],
    notes: [
      'Connect positive terminal to Arduino VIN pin',
      'Connect negative terminal to Arduino GND',
      'Use battery connector with proper polarity protection',
      'Voltage will drop under load - monitor for low battery',
      'Arduino will regulate down to 5V and 3.3V internally'
    ]
  },
  
  safety: {
    level: 'medium',
    warnings: [
      'Risk of explosion if short-circuited',
      'Contains potassium hydroxide - caustic electrolyte',
      'Do not attempt to recharge alkaline batteries',
      'Voltage drops significantly under high current loads'
    ],
    precautions: [
      'Use proper battery holder with secure connections',
      'Implement reverse polarity protection',
      'Monitor battery voltage to prevent over-discharge',
      'Dispose of properly according to local regulations',
      'Store in cool, dry location'
    ],
    maxRatings: {
      current: { min: 0, max: 1000, unit: 'mA' },
      temperature: { min: -18, max: 55, unit: '°C' }
    }
  },
  
  applications: [
    'Portable Arduino projects',
    'Remote sensors and loggers',
    'Backup power supplies',
    'Low-power monitoring systems',
    'Educational projects',
    'Prototyping and testing'
  ],
  
  relatedComponents: ['voltage_regulator', 'capacitor', 'diode'],
  
  arduinoUseCases: [
    {
      description: 'Basic Arduino power supply',
      circuit: '9V battery connected to VIN and GND through battery connector',
      code: `// Monitor battery voltage
int batteryPin = A0; // Voltage divider to read VIN
int reading = analogRead(batteryPin);
float voltage = reading * (5.0 / 1023.0) * 2; // Assuming 2:1 voltage divider
if (voltage < 7.0) {
  // Low battery warning
}`
    },
    {
      description: 'Power-efficient sensor node',
      circuit: '9V battery with low-dropout regulator for stable operation',
      code: `// Use sleep modes to extend battery life
#include <avr/sleep.h>
#include <avr/power.h>

void enterSleep() {
  set_sleep_mode(SLEEP_MODE_PWR_DOWN);
  sleep_enable();
  sleep_mode();
  sleep_disable();
}`
    }
  ],
  
  notes: [
    'Capacity decreases with higher discharge currents',
    'Voltage drops from 9.5V (fresh) to 6.5V (depleted) during use',
    'Internal resistance increases as battery discharges',
    'Temperature affects capacity - reduced performance in cold',
    'Not suitable for high-current applications (>200mA continuous)',
    'Consider lithium 9V for better performance and longer life'
  ],
  
  packages: ['Standard 9V snap connector', 'Battery holder', 'Wire leads'],
  
  symbol: 'BATTERY_SYMBOL'
};

export const BATTERY_9V_LITHIUM: ComponentSpec = {
  id: 'battery_9v_lithium',
  name: '9V Lithium Battery',
  aliases: ['9V lithium', 'lithium 9V', 'Li-FeS2 9V'],
  category: 'power',
  subtype: 'battery',
  description: 'High-performance 9V lithium battery for demanding Arduino applications',
  
  properties: [
    {
      name: 'Nominal Voltage',
      value: { min: 9.0, max: 9.0, unit: 'V', typical: 9.0 },
      unit: 'V',
      description: 'Rated output voltage'
    },
    {
      name: 'Fresh Voltage',
      value: { min: 9.4, max: 9.8, unit: 'V', typical: 9.6 },
      unit: 'V',
      description: 'Open circuit voltage when new'
    },
    {
      name: 'Capacity',
      value: { min: 800, max: 1200, unit: 'mAh', typical: 1000 },
      unit: 'mAh',
      description: 'Typical capacity - significantly higher than alkaline'
    },
    {
      name: 'Internal Resistance',
      value: { min: 0.5, max: 1.5, unit: 'Ω', typical: 1.0 },
      unit: 'Ω',
      description: 'Lower internal resistance than alkaline'
    },
    {
      name: 'Maximum Continuous Current',
      value: { min: 500, max: 1000, unit: 'mA', typical: 750 },
      unit: 'mA',
      description: 'Higher current capability than alkaline'
    }
  ],
  
  standardValues: [
    'Energizer Ultimate Lithium L522',
    'Duracell Ultra Lithium',
    'Panasonic Lithium 9V'
  ],
  
  pinGuidance: {
    required: ['power'],
    notes: [
      'Same connections as alkaline 9V battery',
      'Better voltage regulation under load',
      'Maintains higher voltage throughout discharge cycle',
      'Suitable for higher current applications'
    ]
  },
  
  safety: {
    level: 'medium',
    warnings: [
      'More stable than alkaline but still risk if short-circuited',
      'Do not attempt to recharge',
      'Higher energy density requires careful handling'
    ],
    precautions: [
      'Use proper battery holder and connections',
      'Implement overcurrent protection for high-drain applications',
      'Store and dispose of properly',
      'Monitor for overheating in high-current applications'
    ],
    maxRatings: {
      current: { min: 0, max: 1500, unit: 'mA' },
      temperature: { min: -40, max: 60, unit: '°C' }
    }
  },
  
  applications: [
    'High-current Arduino projects',
    'Long-duration remote monitoring',
    'Cold weather applications',
    'Professional instrumentation',
    'Critical backup power systems'
  ],
  
  relatedComponents: ['voltage_regulator', 'current_limiter', 'protection_diode'],
  
  arduinoUseCases: [
    {
      description: 'High-performance sensor system',
      circuit: 'Lithium 9V with current monitoring and protection',
      code: `// Take advantage of stable voltage and higher capacity
// Same monitoring code as alkaline but with different thresholds
float batteryVoltage = readBatteryVoltage();
if (batteryVoltage > 8.5) {
  // Battery still has significant capacity remaining
}`
    }
  ],
  
  notes: [
    'Approximately 2x capacity of equivalent alkaline battery',
    'Better voltage regulation under load',
    'Superior cold weather performance',
    'Longer shelf life than alkaline',
    'Higher cost but better performance per mAh',
    'Flatter discharge curve maintains performance longer'
  ],
  
  packages: ['Standard 9V snap connector', 'Same as alkaline form factor']
};

export const BATTERY_AA_ALKALINE: ComponentSpec = {
  id: 'battery_aa_alkaline',
  name: 'AA Alkaline Battery',
  aliases: ['AA battery', 'double A', 'LR6', 'AM3'],
  category: 'power',
  subtype: 'battery',
  description: 'Standard AA alkaline battery for multi-cell Arduino power supplies',
  
  properties: [
    {
      name: 'Nominal Voltage',
      value: { min: 1.5, max: 1.5, unit: 'V', typical: 1.5 },
      unit: 'V',
      description: 'Single cell voltage'
    },
    {
      name: 'Fresh Voltage',
      value: { min: 1.55, max: 1.65, unit: 'V', typical: 1.6 },
      unit: 'V',
      description: 'Open circuit voltage when new'
    },
    {
      name: 'Capacity',
      value: { min: 2000, max: 3000, unit: 'mAh', typical: 2500 },
      unit: 'mAh',
      description: 'Typical capacity at moderate discharge rate'
    },
    {
      name: 'Internal Resistance',
      value: { min: 0.1, max: 0.3, unit: 'Ω', typical: 0.2 },
      unit: 'Ω',
      description: 'Lower internal resistance than 9V'
    }
  ],
  
  standardValues: [
    '4x AA = 6V (for Arduino)',
    '6x AA = 9V (for Arduino)', 
    '8x AA = 12V (with regulation)'
  ],
  
  pinGuidance: {
    required: ['power'],
    notes: [
      'Use 4x AA (6V) or 6x AA (9V) in battery holder',
      'Connect battery pack positive to Arduino VIN',
      'Connect battery pack negative to Arduino GND',
      'Higher capacity than single 9V battery',
      'Better current delivery capability'
    ]
  },
  
  safety: {
    level: 'low',
    warnings: [
      'Multiple cells increase total voltage',
      'Risk of leakage if mixed old/new batteries'
    ],
    precautions: [
      'Use all fresh batteries of same type/brand',
      'Replace all batteries at same time',
      'Use proper battery holder with secure connections',
      'Monitor for battery leakage'
    ],
    maxRatings: {
      current: { min: 0, max: 2000, unit: 'mA' },
      temperature: { min: -18, max: 55, unit: '°C' }
    }
  },
  
  applications: [
    'High-capacity portable projects',
    'Motor-driven Arduino projects',
    'Long-duration data logging',
    'Remote sensing stations',
    'Educational robotics projects'
  ],
  
  relatedComponents: ['battery_holder', 'voltage_regulator', 'power_switch'],
  
  arduinoUseCases: [
    {
      description: '4x AA battery pack (6V)',
      circuit: '4x AA in series connected to VIN, with power switch',
      code: `// 4x AA provides ~6.4V fresh, ~4.8V depleted
// Good for moderate power applications
// Monitor total pack voltage`
    },
    {
      description: '6x AA battery pack (9V)',
      circuit: '6x AA in series for higher capacity 9V equivalent',
      code: `// 6x AA provides much higher capacity than single 9V
// ~9.6V fresh, ~7.2V depleted
// Excellent for high-current or long-duration projects`
    }
  ],
  
  notes: [
    'Much higher capacity than 9V batteries',
    'Better current delivery due to lower internal resistance',
    'Multiple cells provide flexibility in voltage selection',
    'More cost-effective than 9V for high-capacity applications',
    'Requires larger battery holder but worth the capacity increase'
  ],
  
  packages: ['4x AA battery holder', '6x AA battery holder', '8x AA battery holder']
};
