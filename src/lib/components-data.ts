import type { PaletteComponent } from '@/lib/types';
import { ArduinoUnoIcon, LedIcon, ResistorIcon, ButtonIcon, PowerIcon } from '@/components/icons';

export const PALETTE_COMPONENTS: PaletteComponent[] = [
  {
    id: 'arduino-uno',
    name: 'Arduino Uno',
    category: 'Boards',
    svg: ArduinoUnoIcon,
    defaultWidth: 80,
    defaultHeight: 53,
  },
  {
    id: 'led',
    name: 'LED',
    category: 'Output',
    svg: LedIcon,
    defaultWidth: 40,
    defaultHeight: 40,
  },
  {
    id: 'resistor',
    name: 'Resistor',
    category: 'Passive',
    svg: ResistorIcon,
    defaultWidth: 60,
    defaultHeight: 20,
  },
  {
    id: 'button',
    name: 'Push Button',
    category: 'Input',
    svg: ButtonIcon,
    defaultWidth: 40,
    defaultHeight: 40,
  },
  {
    id: 'power-source',
    name: 'Power Source',
    category: 'Power',
    svg: PowerIcon,
    defaultWidth: 40,
    defaultHeight: 40,
  },
];

export const COMPONENT_CATEGORIES: PaletteComponent['category'][] = [
  'Boards',
  'Input',
  'Output',
  'Power',
  'Passive',
];
