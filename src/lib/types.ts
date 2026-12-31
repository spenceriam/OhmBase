import type React from 'react';

export type ComponentCategory = keyof typeof import('./component-library').componentLibrary;

/** Direction a wire should leave a pin (in the component's local frame). */
export type PinSide = 'left' | 'right' | 'top' | 'bottom';

/** Electrical role of a pin, used for validation, wire colours and ERC. */
export type PinElectricalType =
  | 'power'
  | 'ground'
  | 'digital'
  | 'analog'
  | 'pwm'
  | 'signal'
  | 'passive';

/**
 * Single source of truth for a pin: its exact local coordinates, escape
 * direction, electrical type and accepted aliases.
 */
export interface PinDef {
  id: string;
  /** Local coordinates relative to the component centre (unrotated). */
  x: number;
  y: number;
  /** Side of the component the wire must exit from. */
  side: PinSide;
  type: PinElectricalType;
  /** Extra accepted spellings (case/underscore-insensitive). */
  aliases?: string[];
}

export interface Point {
  x: number;
  y: number;
}

/** Axis-aligned body outline in local coordinates. */
export interface BodyRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface ComponentSpec {
  name: string;
  width: number;
  height: number;
  pins: Record<string, string[]>;
  /** Canonical pin definitions (the single source of truth). */
  pinDefs: Record<string, PinDef>;
  /** Derived from pinDefs for backwards compatibility. */
  pinPositions: Record<string, { x: number; y: number }>;
  /** True drawn body bounds, used as routing obstacle. */
  body: BodyRect;
  svg: string | ((props: any) => string);
  paletteSvg?: string;
  requiresResistor?: boolean;
  defaultResistor?: string;
  colors?: string[];
  defaultColor?: string;
  values?: string[];
  defaultValue?: string;
}

export interface LibraryComponent {
  id: string;
  spec: ComponentSpec;
  category: ComponentCategory;
}

export interface PaletteComponent extends LibraryComponent {
  // The SVG here is for the palette preview, not the canvas.
  previewSvg: React.FC<React.SVGProps<SVGSVGElement>>;
}

export interface CanvasComponent {
  instanceId: string;
  libraryComponentId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  name: string;
  color?: string;
  value?: string;
}

export type ProjectState = {
  components: CanvasComponent[];
  connections: Wire[];
};

export type Wire = {
  id: string;
  startComponentId: string;
  startPinId: string;
  endComponentId: string;
  endPinId: string;
  color: string;
};

/**
 * Legacy schematic types used by the pin-assignment library.
 * These were referenced but never declared, which broke type-checking.
 */
export interface Component {
  id: string;
  type: string;
  position: [number, number];
  rotation: number;
  properties?: Record<string, any>;
}

export interface Connection {
  id: string;
  fromComponent: string;
  fromPin: string;
  toComponent?: string;
  toPin: string;
  wireColor: string;
}

export interface Schematic {
  components: Component[];
  connections: Connection[];
}
