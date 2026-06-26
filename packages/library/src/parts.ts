import type { PartDef } from './types';

// Each definition cites a source (BUILD_SPEC §11.2 sourcing policy). Anchors are in each part art's
// local frame (see app/features/canvas/parts.tsx).

export const RESISTOR: PartDef = {
  id: 'resistor',
  name: 'Resistor',
  symbol: 'resistor',
  width: 90,
  height: 22,
  pins: [
    { id: '1', role: 'passive', required: true, x: -45, y: 0 },
    { id: '2', role: 'passive', required: true, x: 45, y: 0 },
  ],
  values: ['100ohm', '220ohm', '330ohm', '1kohm', '10kohm'],
  defaultValue: '220ohm',
  source: { datasheet: 'Vishay CRCW e-series, std E12 values', reviewed: '2026-06-01' },
};

export const LED_5MM: PartDef = {
  id: 'led_5mm',
  name: 'LED 5 mm',
  symbol: 'led',
  width: 30,
  height: 74,
  pins: [
    { id: 'anode', label: 'A', role: 'power_in', polarity: '+', required: true, x: -7, y: 44 },
    { id: 'cathode', label: 'K', role: 'power_out', polarity: '-', required: true, x: 7, y: 44 },
  ],
  values: ['red', 'green', 'yellow', 'blue'],
  defaultValue: 'red',
  rules: ['needs_series_resistance', 'polarized'],
  ratings: { vf_typ: 2.0, if_max_mA: 20 },
  source: { datasheet: 'Kingbright WP7113ID rev V.6A', reviewed: '2026-06-01' },
};

export const BUTTON_6MM: PartDef = {
  id: 'button_6mm',
  name: 'Push button',
  symbol: 'button',
  width: 56,
  height: 56,
  pins: [
    { id: '1', role: 'passive', required: true, x: -34, y: 0 },
    { id: '2', role: 'passive', required: true, x: 34, y: 0 },
  ],
  source: { datasheet: 'Omron B3F-1000 tactile switch', reviewed: '2026-06-01' },
};

export const PIEZO_BUZZER: PartDef = {
  id: 'buzzer',
  name: 'Piezo buzzer',
  symbol: 'buzzer',
  width: 52,
  height: 78,
  pins: [
    { id: 'pos', label: '+', role: 'power_in', polarity: '+', required: true, x: -14, y: 44 },
    { id: 'neg', label: '-', role: 'power_out', polarity: '-', required: true, x: 14, y: 44 },
  ],
  source: { datasheet: 'TDK PS1240P02BT piezo buzzer', reviewed: '2026-06-01' },
};

export const CAPACITOR: PartDef = {
  id: 'capacitor',
  name: 'Capacitor',
  symbol: 'capacitor',
  width: 44,
  height: 40,
  pins: [
    { id: '1', role: 'passive', required: true, x: -22, y: 0 },
    { id: '2', role: 'passive', required: true, x: 22, y: 0 },
  ],
  values: ['100nF', '1uF', '10uF', '100uF'],
  defaultValue: '100nF',
  source: { datasheet: 'Murata GRM series MLCC', reviewed: '2026-06-01' },
};

export const PARTS: Record<string, PartDef> = {
  [RESISTOR.id]: RESISTOR,
  [LED_5MM.id]: LED_5MM,
  [BUTTON_6MM.id]: BUTTON_6MM,
  [PIEZO_BUZZER.id]: PIEZO_BUZZER,
  [CAPACITOR.id]: CAPACITOR,
};
