/**
 * Arduino Nano Every Board Capabilities and Pin Definitions
 * Based on ATmega4809 microcontroller specifications
 * Compact 30-pin DIP package layout
 */

import { BoardCapabilities, PinDefinition, PinAssignmentConstraints } from './types';

export const ARDUINO_NANO_EVERY_PINS: PinDefinition[] = [
  // Digital Pins (D0-D13) - similar to Uno but different physical layout
  {
    id: 'D0',
    number: 0,
    label: 'D0 (RX)',
    type: 'communication',
    categories: ['serial'],
    position: [50, 150], // Left side of nano
    available: false,
    capabilities: { serialRx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial receive pin'
  },
  {
    id: 'D1',
    number: 1,
    label: 'D1 (TX)',
    type: 'communication',
    categories: ['serial'],
    position: [50, 170],
    available: false,
    capabilities: { serialTx: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'Serial transmit pin'
  },
  {
    id: 'D2',
    number: 2,
    label: 'D2',
    type: 'digital',
    categories: ['gpio'],
    position: [50, 190],
    available: true,
    maxCurrent: 20,
    voltage: 5
  },
  {
    id: 'D3',
    number: 3,
    label: 'D3 (PWM)',
    type: 'pwm',
    categories: ['gpio', 'pwm'],
    position: [50, 210],
    available: true,
    capabilities: { pwm: true, analogWrite: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable'
  },
  {
    id: 'D4',
    number: 4,
    label: 'D4',
    type: 'digital',
    categories: ['gpio'],
    position: [50, 230],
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
    position: [50, 250],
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
    position: [50, 270],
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
    position: [50, 290],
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
    position: [50, 310],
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
    position: [50, 330],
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
    position: [50, 350],
    available: true,
    capabilities: { pwm: true, analogWrite: true, spiSS: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'PWM capable, SPI Slave Select'
  },
  {
    id: 'D11',
    number: 11,
    label: 'D11 (MOSI)',
    type: 'digital',
    categories: ['gpio', 'spi'],
    position: [50, 370],
    available: true,
    capabilities: { spiMOSI: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Master Out Slave In'
  },
  {
    id: 'D12',
    number: 12,
    label: 'D12 (MISO)',
    type: 'digital',
    categories: ['gpio', 'spi'],
    position: [50, 390],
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
    position: [50, 410],
    available: true,
    capabilities: { spiSCK: true },
    maxCurrent: 20,
    voltage: 5,
    notes: 'SPI Serial Clock, connected to built-in LED'
  },

  // Analog Pins (A0-A7) - Nano Every has 8 analog pins
  {
    id: 'A0',
    number: 14,
    label: 'A0',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [150, 410], // Right side of nano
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
    position: [150, 390],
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
    position: [150, 370],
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
    position: [150, 350],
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
    position: [150, 330],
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
    position: [150, 310],
    available: true,
    capabilities: { analogRead: true, i2cSCL: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, I2C Clock line, can be used as digital pin D19'
  },
  {
    id: 'A6',
    number: 20,
    label: 'A6',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [150, 290],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D20'
  },
  {
    id: 'A7',
    number: 21,
    label: 'A7',
    type: 'analog',
    categories: ['adc', 'gpio'],
    position: [150, 270],
    available: true,
    capabilities: { analogRead: true },
    maxCurrent: 20,
    voltage: 5,
    notes: '10-bit ADC, can be used as digital pin D21'
  },

  // Power Pins
  {
    id: '5V',
    label: '5V',
    type: 'power',
    categories: ['power'],
    position: [150, 250],
    available: true,
    voltage: 5,
    notes: 'Regulated 5V output'
  },
  {
    id: '3V3',
    label: '3.3V',
    type: 'power',
    categories: ['power'],
    position: [150, 230],
    available: true,
    voltage: 3.3,
    notes: 'Regulated 3.3V output'
  },
  {
    id: 'VIN',
    label: 'VIN',
    type: 'power',
    categories: ['power'],
    position: [150, 210],
    available: true,
    notes: 'External power input, 7-21V'
  },

  // Ground Pins
  {
    id: 'GND1',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [150, 190],
    available: true,
    notes: 'Ground reference'
  },
  {
    id: 'GND2',
    label: 'GND',
    type: 'ground',
    categories: ['gnd'],
    position: [150, 170],
    available: true,
    notes: 'Ground reference'
  },

  // Special Pins
  {
    id: 'RESET',
    label: 'RESET',
    type: 'digital',
    categories: ['gpio'],
    position: [150, 150],
    available: false,
    notes: 'Reset pin'
  },
  {
    id: 'AREF',
    label: 'AREF',
    type: 'analog',
    categories: ['adc'],
    position: [50, 130],
    available: false,
    notes: 'Analog reference voltage for ADC'
  }
];

export const ARDUINO_NANO_EVERY_CAPABILITIES: BoardCapabilities = {
  id: 'arduino_nano_every',
  name: 'Arduino Nano Every',
  version: 'Every',
  
  microcontroller: {
    name: 'ATmega4809',
    architecture: 'AVR',
    clockSpeed: 20, // MHz
    flashMemory: 48, // KB
    sram: 6, // KB
    eeprom: 0.256 // KB (256 bytes)
  },
  
  operating: {
    voltage: 5, // V
    inputVoltageMin: 7, // V
    inputVoltageMax: 21, // V
    inputVoltageRecommendedMin: 7, // V
    inputVoltageRecommendedMax: 12 // V
  },
  
  pins: ARDUINO_NANO_EVERY_PINS,
  
  dimensions: {
    width: 45, // mm
    height: 18, // mm
    thickness: 1.6 // mm
  },
  
  features: {
    usbType: 'micro-usb'
  },
  
  currentLimits: {
    perPin: 20, // mA (recommended)
    totalPins: 200, // mA
    rail5V: 500, // mA
    rail3V3: 200 // mA
  }
};

export const ARDUINO_NANO_EVERY_CONSTRAINTS: PinAssignmentConstraints = {
  reserved: ['D0', 'D1', 'RESET', 'AREF'],
  avoid: ['D0', 'D1'],
  
  preferences: {
    led: ['D13', 'D12', 'D8', 'D7', 'D4'],
    button: ['D2', 'D3', 'D4', 'D7', 'D8'],
    potentiometer: ['A0', 'A1', 'A2', 'A3', 'A6', 'A7'],
    sensor: ['A0', 'A1', 'A2', 'A3', 'A6', 'A7', 'D2', 'D3'],
    motor: ['D3', 'D5', 'D6', 'D9', 'D10']
  },
  
  rules: {
    requiresPWM: ['servo', 'motor_dc', 'led_dimmer'],
    requiresAnalog: ['potentiometer', 'light_sensor', 'temperature_sensor'],
    requiresInterrupt: ['encoder', 'button_interrupt'],
    avoidSerial: ['led', 'button', 'potentiometer', 'sensor', 'motor']
  }
};
