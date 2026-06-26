import type { BoardDef, BoardPinDef } from './types';

// Arduino Uno R3 — capabilities ported from v1 src/lib/boards/arduino-uno.ts (ATmega328P).
// Anchors are placed along the headers of the board art (300x210, top-left origin).
// NOTE: v1's pin `position` coords were placeholders; these anchors match the new art instead.

const dig = (n: number, label: string, caps: BoardPinDef['capabilities'] = {}): BoardPinDef => ({
  id: `D${n}`,
  label,
  role: caps?.pwm ? 'pwm' : 'gpio',
  capabilities: caps,
  maxCurrent: 20,
  voltage: 5,
  available: n !== 0 && n !== 1,
  x: 40 + n * 18,
  y: 14,
});

const ana = (n: number, caps: BoardPinDef['capabilities'] = {}): BoardPinDef => ({
  id: `A${n}`,
  label: `A${n}`,
  role: 'analog',
  capabilities: { analogRead: true, ...caps },
  maxCurrent: 20,
  voltage: 5,
  available: true,
  x: 200 + n * 18,
  y: 196,
});

const UNO_PINS: BoardPinDef[] = [
  dig(0, 'D0 (RX)', { serialRx: true }),
  dig(1, 'D1 (TX)', { serialTx: true }),
  dig(2, 'D2 (INT0)', { interrupt: true }),
  dig(3, 'D3 (PWM)', { pwm: true, analogWrite: true, interrupt: true }),
  dig(4, 'D4'),
  dig(5, 'D5 (PWM)', { pwm: true, analogWrite: true }),
  dig(6, 'D6 (PWM)', { pwm: true, analogWrite: true }),
  dig(7, 'D7'),
  dig(8, 'D8'),
  dig(9, 'D9 (PWM)', { pwm: true, analogWrite: true }),
  dig(10, 'D10 (PWM/SS)', { pwm: true, analogWrite: true, spiSS: true }),
  dig(11, 'D11 (PWM/MOSI)', { pwm: true, analogWrite: true, spiMOSI: true }),
  dig(12, 'D12 (MISO)', { spiMISO: true }),
  dig(13, 'D13 (SCK/LED)', { spiSCK: true }),
  ana(0),
  ana(1),
  ana(2),
  ana(3),
  ana(4, { i2cSDA: true }),
  ana(5, { i2cSCL: true }),
  { id: 'VIN', label: 'VIN', role: 'power', available: true, x: 70, y: 196 },
  { id: '5V', label: '5V', role: 'power', voltage: 5, available: true, x: 100, y: 196 },
  { id: '3V3', label: '3.3V', role: 'power', voltage: 3.3, maxCurrent: 50, available: true, x: 130, y: 196 },
  { id: 'GND', label: 'GND', role: 'ground', available: true, x: 160, y: 196 },
];

export const ARDUINO_UNO_R3: BoardDef = {
  id: 'arduino_uno_r3',
  ref: 'UNO',
  name: 'Arduino Uno R3',
  width: 300,
  height: 210,
  operatingVoltage: 5,
  currentLimits: { perPin: 20, total: 200, rail5V: 500, rail3V3: 50 },
  pins: UNO_PINS,
  source: { datasheet: 'Arduino Uno Rev3 official docs', reviewed: '2026-06-01' },
};

// Arduino Nano — same ATmega328P silicon as the Uno, smaller board. Same pin capabilities.
export const ARDUINO_NANO: BoardDef = {
  id: 'arduino_nano',
  ref: 'NANO',
  name: 'Arduino Nano',
  width: 300,
  height: 210,
  operatingVoltage: 5,
  currentLimits: { perPin: 20, total: 200, rail5V: 500, rail3V3: 50 },
  pins: UNO_PINS.map((p) => ({ ...p })),
  source: { datasheet: 'Arduino Nano (ATmega328P) official docs', reviewed: '2026-06-01' },
};

// ESP32 DevKit — Xtensa, 3.3 V logic. A representative subset of GPIO/ADC pins.
const esp = (n: number, caps: BoardPinDef['capabilities'] = {}, x = 40, y = 14): BoardPinDef => ({
  id: `GPIO${n}`,
  label: `GPIO${n}`,
  role: caps?.analogRead ? 'analog' : 'gpio',
  capabilities: { pwm: true, ...caps },
  maxCurrent: 12,
  voltage: 3.3,
  available: true,
  x,
  y,
});

export const ESP32_DEVKIT: BoardDef = {
  id: 'esp32_devkit',
  ref: 'ESP',
  name: 'ESP32 DevKit',
  width: 300,
  height: 210,
  operatingVoltage: 3.3,
  currentLimits: { perPin: 12, total: 200, rail5V: 500, rail3V3: 600 },
  pins: [
    esp(2, {}, 40, 14),
    esp(4, {}, 70, 14),
    esp(5, {}, 100, 14),
    esp(13, {}, 130, 14),
    esp(18, {}, 160, 14),
    esp(19, {}, 190, 14),
    esp(21, { i2cSDA: true }, 220, 14),
    esp(22, { i2cSCL: true }, 250, 14),
    esp(34, { analogRead: true }, 200, 196),
    esp(35, { analogRead: true }, 230, 196),
    { id: '3V3', label: '3.3V', role: 'power', voltage: 3.3, available: true, x: 100, y: 196 },
    { id: '5V', label: '5V', role: 'power', voltage: 5, available: true, x: 70, y: 196 },
    { id: 'GND', label: 'GND', role: 'ground', available: true, x: 130, y: 196 },
  ],
  source: { datasheet: 'Espressif ESP32 DevKitC datasheet', reviewed: '2026-06-01' },
};

export const BOARDS: Record<string, BoardDef> = {
  [ARDUINO_UNO_R3.id]: ARDUINO_UNO_R3,
  [ARDUINO_NANO.id]: ARDUINO_NANO,
  [ESP32_DEVKIT.id]: ESP32_DEVKIT,
};
