import type React from 'react';

export type ComponentCategory = keyof typeof import('./component-library').componentLibrary;

export interface ComponentSpec {
  name: string;
  width: number;
  height: number;
  pins: Record<string, string[]>;
  pinPositions: Record<string, { x: number; y: number }>;
  svg: string | ((props: any) => string);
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
  aiSchematic: string | null; // Deprecated but kept for loading old projects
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
