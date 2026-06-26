// Curated library definition format (BUILD_SPEC §11.2). Each part/board encodes its truth once.
// Pin anchors are in the part art's local coordinate frame; the app resolves absolute positions as
// placement + anchor (+ rotation), so wires terminate at exact pin centers.

export type PinRole =
  | 'power' // a supply pin on the board (5V/3V3/VIN)
  | 'ground'
  | 'gpio' // generic digital I/O
  | 'analog'
  | 'pwm'
  | 'passive' // a non-polar two-terminal pin (resistor, button)
  | 'power_in' // a part terminal that current flows into (LED anode)
  | 'power_out'; // a part terminal that current flows out of (LED cathode)

export interface PinCapabilities {
  pwm?: boolean;
  interrupt?: boolean;
  analogRead?: boolean;
  analogWrite?: boolean;
  i2cSDA?: boolean;
  i2cSCL?: boolean;
  spiSS?: boolean;
  spiMOSI?: boolean;
  spiMISO?: boolean;
  spiSCK?: boolean;
  serialRx?: boolean;
  serialTx?: boolean;
}

/** A pin on a part (resistor, LED, button, sensor…). */
export interface PartPinDef {
  id: string;
  label?: string;
  role: PinRole;
  polarity?: '+' | '-';
  required?: boolean;
  /** Anchor in the part art's local coordinate frame. */
  x: number;
  y: number;
}

export interface PartDef {
  id: string;
  name: string;
  /** Schematic symbol family used by the Schematic view. */
  symbol: 'resistor' | 'led' | 'button' | 'buzzer' | 'capacitor' | 'generic';
  width: number;
  height: number;
  pins: PartPinDef[];
  values?: string[];
  defaultValue?: string;
  /** Rule ids consumed by ERC, e.g. "needs_series_resistance", "polarized". */
  rules?: string[];
  ratings?: { vf_typ?: number; if_max_mA?: number };
  source?: { datasheet: string; reviewed: string };
}

/** A pin on a board. Carries capability + electrical data for ERC-06/07/08. */
export interface BoardPinDef {
  id: string;
  label: string;
  role: PinRole;
  capabilities?: PinCapabilities;
  maxCurrent?: number;
  voltage?: number;
  available?: boolean;
  /** Anchor in the board art's local frame. */
  x: number;
  y: number;
}

export interface BoardDef {
  id: string;
  /** Reference designator used in nets, e.g. "UNO". */
  ref: string;
  name: string;
  width: number;
  height: number;
  operatingVoltage: number;
  currentLimits: { perPin: number; total: number; rail5V: number; rail3V3: number };
  pins: BoardPinDef[];
  source?: { datasheet: string; reviewed: string };
}
