/**
 * Arduino Mega 2560 Rev3 Board Capabilities and Pin Definitions
 * Based on ATmega2560 microcontroller specifications
 * 54 digital pins, 16 analog inputs, 4 serial ports
 */

import { BoardCapabilities, PinDefinition, PinAssignmentConstraints } from './types';

export const ARDUINO_MEGA_PINS: PinDefinition[] = [
  // Digital Pins (D0-D53) - showing key pins, full implementation would include all 54
  
  // Serial 0 (USB)
  {
    id: 'D0',
    number: 0,
    label: 'D0 (RX0)',
    type: 'communication',
    categories: ['serial'],
    position: [100, 200],
    available: false,
    capabilities: { serialRx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial 0 receive pin (USB)'
  },
  {
    id: 'D1',
    number: 1,
    label: 'D1 (TX0)',
    type: 'communication',
    categories: ['serial'],
    position: [100, 220],
    available: false,
    capabilities: { serialTx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial 0 transmit pin (USB)'
  },

  // PWM Pins (15 total PWM pins on Mega)
  {
    id: 'D2',
    number: 2,
    label: 'D2 (PWM)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [100, 240],
    available: true,
    capabilities: { pwm: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable'
  },
  {
    id: 'D3',
    number: 3,
    label: 'D3 (PWM)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [100, 260],
    available: true,
    capabilities: { pwm: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable'
  },

  // Continue with key digital pins...
  {
    id: 'D4',
    number: 4,
    label: 'D4',
    type: 'digital',
    categories: ['gpio'],
    position: [100, 280],
    available: true,
    maxCurrent: 20,
    voltage: 5
  },
  {
    id: 'D5',
    number: 5,
    label: 'D5 (PWM)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [100, 300],
    available: true,
    capabilities: { pwm: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable'
  },

  // Serial 1 pins
  {
    id: 'D18',
    number: 18,
    label: 'D18 (TX1)',
    type: 'communication',
    categories: ['gpio', 'serial'],
    position: [100, 580],
    available: true,
    capabilities: { serialTx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial 1 transmit pin'
  },
  {
    id: 'D19',
    number: 19,
    label: 'D19 (RX1)',
    type: 'communication',
    categories: ['gpio', 'serial'],
    position: [100, 600],
    available: true,
    capabilities: { serialRx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial 1 receive pin'
  },

  // I2C pins
  {
    id: 'D20',
    number: 20,
    label: 'D20 (SDA)',
    type: 'communication',
    categories: ['gpio', 'i2c'],
    position: [100, 620],
    available: true,
    capabilities: { i2cSDA: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'I2C Data line'
  },
  {
    id: 'D21',
    number: 21,
    label: 'D21 (SCL)',
    type: 'communication',
    categories: ['gpio', 'i2c'],
    position: [100, 640],
    available: true,
    capabilities: { i2cSCL: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'I2C Clock line'
  },

  // SPI pins
  {
    id: 'D50',
    number: 50,
    label: 'D50 (MISO)',
    type: 'communication',
    categories: ['gpio', 'spi'],
    position: [400, 200],
    available: true,
    capabilities: { spiMISO: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Master In Slave Out'
  },
  {
    id: 'D51',
    number: 51,
    label: 'D51 (MOSI)',
    type: 'communication',
    categories: ['gpio', 'spi'],
    position: [400, 220],
    available: true,
    capabilities: { spiMOSI: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Master Out Slave In'
  },
  {
    id: 'D52',
    number: 52,
    label: 'D52 (SCK)',
    type: 'communication',
    categories: ['gpio', 'spi'],
    position: [400, 240],
    available: true,
    capabilities: { spiSCK: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Serial Clock'
  },
  {
    id: 'D53',
    number: 53,
    label: 'D53 (SS)',
    type: 'communication',
    categories: ['gpio', 'spi'],
    position: [400, 260],
    available: true,
    capabilities: { spiSS: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Slave Select'
  },

  // Analog Pins (A0-A15) - 16 analog inputs
  {
    id: 'A0',
    number: 54,
    label: 'A0',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 200],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D54'
  },
  {
    id: 'A1',
    number: 55,
    label: 'A1',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 220],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D55'
  },
  {
    id: 'A2',
    number: 56,
    label: 'A2',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 240],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D56'
  },
  {
    id: 'A3',
    number: 57,
    label: 'A3',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 260],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D57'
  },
  {
    id: 'A4',
    number: 58,
    label: 'A4',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 280],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D58'
  },
  {
    id: 'A5',
    number: 59,
    label: 'A5',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 300],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D59'
  },
  // A6-A15 would continue similarly...

  // Power Pins
  {
    id: '5V',
    label: '5V',
    type: 'power',
    categories: ['power'],
    position: [200, 100],
    available: true,
    voltage: 5,
    notes: 'Regulated 5V output'
  },
  {
    id: '3V3',
    label: '3.3V',
    type: 'power',
    categories: ['power'],
    position: [220, 100],
    available: true,
    voltage: 3.3,
    notes: 'Regulated 3.3V output'
  },
  {
    id: 'VIN',
    label: 'VIN',
    type: 'power',
    categories: ['power'],
    position: [180, 100],
    available: true,
    notes: 'External power input, 7-12V recommended'
  },

  // Ground Pins (multiple)
  {
    id: 'GND1',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [200, 120],
    available: true,
    notes: 'Ground reference'
  },
  {
    id: 'GND2',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [200, 680],
    available: true,
    notes: 'Ground reference'
  },

  // Special Pins
  {
    id: 'RESET',
    label: 'RESET',
    type: 'digital',
    categories: ['gpio'],
    position: [160, 100],
    available: false,
    notes: 'Reset pin'
  },
  {
    id: 'IOREF',
    label: 'IOREF',
    type: 'power',
    categories: ['power'],
    position: [240, 100],
    available: false,
    voltage: 5,
    notes: 'I/O reference voltage'
  },
  {
    id: 'AREF',
    label: 'AREF',
    type: 'analog',
    categories: ['adc'],
    position: [320, 320],
    available: false,
    notes: 'Analog reference voltage for ADC'
  }
];

export const ARDUINO_MEGA_CAPABILITIES: BoardCapabilities = {
  id: 'arduino_mega_2560',
  name: 'Arduino Mega 2560',
  version: 'Rev3',
  
  microcontroller: {
    name: 'ATmega2560',
    architecture: 'AVR',
    clockSpeed: 16, // MHz
    flashMemory: 256, // KB (8KB used by bootloader)
    sram: 8, // KB
    eeprom: 4 // KB
  },
  
  operating: {
    voltage: 5, // V
    inputVoltageMin: 7, // V
    inputVoltageMax: 12, // V (recommended max)
    inputVoltageRecommendedMin: 7, // V
    inputVoltageRecommendedMax: 12 // V
  },
  
  pins: ARDUINO_MEGA_PINS,
  
  dimensions: {
    width: 101.52, // mm
    height: 53.3, // mm
    thickness: 1.6 // mm
  },
  
  features: {
    usbType: 'usb-b'
  },
  
  currentLimits: {
    perPin: 20, // mA (recommended)
    totalPins: 200, // mA
    rail5V: 500, // mA
    rail3V3: 50 // mA
  }
};

export const ARDUINO_MEGA_CONSTRAINTS: PinAssignmentConstraints = {
  reserved: ['D0', 'D1', 'RESET', 'IOREF', 'AREF'],
  avoid: ['D0', 'D1'], // Main serial pins
  
  preferences: {
    led: ['D13', 'D12', 'D8', 'D7', 'D4', 'D22', 'D24', 'D26'], // More options due to more pins
    button: ['D2', 'D3', 'D21', 'D20', 'D19', 'D18'], // Interrupt and communication pins
    potentiometer: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'], // Many analog options
    sensor: ['A0', 'A1', 'A2', 'A3', 'A8', 'A9', 'A10', 'A11'], // Analog sensors
    motor: ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'] // Many PWM options
  },
  
  rules: {
    requiresPWM: ['servo', 'motor_dc', 'led_dimmer'],
    requiresAnalog: ['potentiometer', 'light_sensor', 'temperature_sensor'],
    requiresInterrupt: ['encoder', 'button_interrupt'],
    avoidSerial: ['led', 'button', 'potentiometer', 'sensor', 'motor']
  }
};
