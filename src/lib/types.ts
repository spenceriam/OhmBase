import type React from 'react';

export type ComponentCategory = 'Boards' | 'Input' | 'Output' | 'Power' | 'Passive';

export interface PaletteComponent {
  id: string;
  name: string;
  category: ComponentCategory;
  svg: React.FC<React.SVGProps<SVGSVGElement>>;
  defaultWidth: number;
  defaultHeight: number;
}

export interface CanvasComponent extends PaletteComponent {
  instanceId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}
