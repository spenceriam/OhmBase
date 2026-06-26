// @ohmbase/library — curated part definitions + board capabilities.
import type { Board } from '@ohmbase/netlist';
import { PARTS } from './parts';
import { BOARDS } from './boards';
import type { BoardDef, BoardPinDef, PartDef, PartPinDef } from './types';

export const LIBRARY_VERSION = '0.1.0';

export * from './types';
export { PARTS } from './parts';
export { RESISTOR, LED_5MM, BUTTON_6MM, PIEZO_BUZZER, CAPACITOR } from './parts';
export { BOARDS, ARDUINO_UNO_R3, ARDUINO_NANO, ESP32_DEVKIT } from './boards';

export function getPart(id: string): PartDef | null {
  return PARTS[id] ?? null;
}

export function getBoard(id: Board | string): BoardDef | null {
  return BOARDS[id] ?? null;
}

export function getPartPin(part: PartDef, pinId: string): PartPinDef | null {
  return part.pins.find((p) => p.id === pinId) ?? null;
}

export function getBoardPin(board: BoardDef, pinId: string): BoardPinDef | null {
  return board.pins.find((p) => p.id === pinId) ?? null;
}
