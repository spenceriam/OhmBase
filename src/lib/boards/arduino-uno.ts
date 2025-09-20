/**
 * Arduino Uno R3/R4 Board Capabilities and Pin Definitions
 * Based on ATmega328P microcontroller specifications
 * Reference: https://www.circuito.io/blog/arduino-uno-pinout/
 */

import { BoardCapabilities, PinDefinition, PinAssignmentConstraints } from './types';

export const ARDUINO_UNO_PINS: PinDefinition[] = [
  // Digital Pins (D0-D13)
  {
    id: 'D0',
    number: 0,
    label: 'D0 (RX)',
    type: 'communication',
    categories: ['serial'],
    position: [100, 200], // SVG coordinates - to be adjusted
    available: false, // Reserved for Serial communication
    capabilities: { serialRx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial receive pin - avoid for general use'
  },
  {
    id: 'D1',
    number: 1,
    label: 'D1 (TX)',
    type: 'communication',
    categories: ['serial'],
    position: [100, 220],
    available: false, // Reserved for Serial communication
    capabilities: { serialTx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial transmit pin - avoid for general use'
  },
  {
    id: 'D2',
    number: 2,
    label: 'D2 (INT0)',
    type: 'digital',
    categories: ['gpio'],
    position: [100, 240],
    available: true,
    capabilities: { interrupt: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'External interrupt pin INT0'
  },
  {
    id: 'D3',
    number: 3,
    label: 'D3 (PWM/INT1)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [100, 260],
    available: true,
    capabilities: { pwm: true, interrupt: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable, External interrupt pin INT1'
  },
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
  {
    id: 'D6',
    number: 6,
    label: 'D6 (PWM)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [100, 320],
    available: true,
    capabilities: { pwm: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable'
  },
  {
    id: 'D7',
    number: 7,
    label: 'D7',
    type: 'digital',
    categories: ['gpio'],
    position: [100, 340],
    available: true,
    maxCurrent: 20,
    voltage: 5
  },
  {
    id: 'D8',
    number: 8,
    label: 'D8',
    type: 'digital',
    categories: ['gpio'],
    position: [100, 360],
    available: true,
    maxCurrent: 20,
    voltage: 5
  },
  {
    id: 'D9',
    number: 9,
    label: 'D9 (PWM)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [100, 380],
    available: true,
    capabilities: { pwm: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable'
  },
  {
    id: 'D10',
    number: 10,
    label: 'D10 (PWM/SS)',
    type: 'pwm',
    categories: ['gpio', 'pwm', 'spi'],
    position: [100, 400],
    available: true,
    capabilities: { pwm: true, analogWrite: true, spiSS: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable, SPI Slave Select'
  },
  {
    id: 'D11',
    number: 11,
    label: 'D11 (PWM/MOSI)',
    type: 'pwm',
    categories: ['gpio', 'pwm', 'spi'],
    position: [100, 420],
    available: true,
    capabilities: { pwm: true, analogWrite: true, spiMOSI: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable, SPI Master Out Slave In'
  },
  {
    id: 'D12',
    number: 12,
    label: 'D12 (MISO)',
    type: 'digital',
    categories: ['gpio', 'spi'],
    position: [100, 440],
    available: true,
    capabilities: { spiMISO: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Master In Slave Out'
  },
  {
    id: 'D13',
    number: 13,
    label: 'D13 (SCK/LED)',
    type: 'digital',
    categories: ['gpio', 'spi'],
    position: [100, 460],
    available: true,
    capabilities: { spiSCK: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Serial Clock, connected to built-in LED'
  },
  
  // Analog Pins (A0-A5) - can also function as digital pins
  {
    id: 'A0',
    number: 14, // Digital pin number when used as digital
    label: 'A0',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 200],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D14'
  },
  {
    id: 'A1',
    number: 15,
    label: 'A1',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 220],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D15'
  },
  {
    id: 'A2',
    number: 16,
    label: 'A2',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 240],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D16'
  },
  {
    id: 'A3',
    number: 17,
    label: 'A3',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [300, 260],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D17'
  },
  {
    id: 'A4',
    number: 18,
    label: 'A4 (SDA)',
    type: 'analog',
    categories: ['adc', 'gpio', 'i2c'],
    position: [300, 280],
    available: true,
    capabilities: { analogRead: true, i2cSDA: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, I2C Data line, can be used as digital pin D18'
  },
  {
    id: 'A5',
    number: 19,
    label: 'A5 (SCL)',
    type: 'analog',
    categories: ['adc', 'gpio', 'i2c'],
    position: [300, 300],
    available: true,
    capabilities: { analogRead: true, i2cSCL: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, I2C Clock line, can be used as digital pin D19'
  },
  
  // Power Pins
  {
    id: '5V',
    label: '5V',
    type: 'power',
    categories: ['power'],
    position: [200, 100],
    available: true,
    voltage: 5,
    notes: 'Regulated 5V output, max current depends on power source'
  },
  {
    id: '3V3',
    label: '3.3V',
    type: 'power',
    categories: ['power'],
    position: [220, 100],
    available: true,
    voltage: 3.3,
    notes: 'Regulated 3.3V output, limited current capacity'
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
  
  // Ground Pins (multiple GND pins available)
  {
    id: 'GND',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [200, 120],
    available: true,
    notes: 'Primary ground reference - AI-compatible pin name'
  },
  {
    id: 'GND1',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [200, 120],
    available: true,
    notes: 'Ground reference - all GND pins are interconnected'
  },
  {
    id: 'GND2',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [200, 480],
    available: true,
    notes: 'Ground reference - all GND pins are interconnected'
  },
  
  // Special Pins
  {
    id: 'RESET',
    label: 'RESET',
    type: 'digital',
    categories: ['gpio'],
    position: [160, 100],
    available: false,
    notes: 'Reset pin - brings LOW to restart the program'
  },
  {
    id: 'IOREF',
    label: 'IOREF',
    type: 'power',
    categories: ['power'],
    position: [240, 100],
    available: false,
    voltage: 5,
    notes: 'I/O reference voltage - provides voltage reference for shields'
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

export const ARDUINO_UNO_CAPABILITIES: BoardCapabilities = {
  id: 'arduino_uno_r3',
  name: 'Arduino Uno R3',
  version: 'R3',
  
  microcontroller: {
    name: 'ATmega328P',
    architecture: 'AVR',
    clockSpeed: 16, // MHz
    flashMemory: 32, // KB (0.5KB used by bootloader)
    sram: 2, // KB
    eeprom: 1 // KB
  },
  
  operating: {
    voltage: 5, // V
    inputVoltageMin: 5, // V (USB power)
    inputVoltageMax: 20, // V (absolute max)
    inputVoltageRecommendedMin: 7, // V
    inputVoltageRecommendedMax: 12 // V
  },
  
  pins: ARDUINO_UNO_PINS,
  
  dimensions: {
    width: 68.6, // mm
    height: 53.4, // mm
    thickness: 1.6 // mm
  },
  
  features: {
    usbType: 'usb-b'
  },
  
  currentLimits: {
    perPin: 20, // mA (recommended), 40mA absolute max
    totalPins: 200, // mA (absolute max for all pins combined)
    rail5V: 500, // mA (when powered via USB)
    rail3V3: 50 // mA (limited by onboard regulator)
  }
};

export const ARDUINO_UNO_CONSTRAINTS: PinAssignmentConstraints = {
  reserved: ['D0', 'D1', 'RESET', 'IOREF', 'AREF'],
  avoid: ['D0', 'D1'], // Serial pins should be avoided for general use
  
  preferences: {
    led: ['D13', 'D12', 'D8', 'D7', 'D4'], // D13 has built-in LED
    button: ['D2', 'D3', 'D4', 'D7', 'D8'], // Prefer interrupt-capable pins for buttons
    potentiometer: ['A0', 'A1', 'A2', 'A3'], // Analog pins for potentiometers
    sensor: ['A0', 'A1', 'A2', 'A3', 'D2', 'D3'], // Analog for analog sensors, interrupt pins for digital
    motor: ['D3', 'D5', 'D6', 'D9', 'D10', 'D11'] // PWM pins for motor control
  },
  
  rules: {
    requiresPWM: ['servo', 'motor_dc', 'led_dimmer'],
    requiresAnalog: ['potentiometer', 'light_sensor', 'temperature_sensor'],
    requiresInterrupt: ['encoder', 'button_interrupt'],
    avoidSerial: ['led', 'button', 'potentiometer', 'sensor', 'motor']
  }
};
