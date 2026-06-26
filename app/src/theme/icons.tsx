import type { CSSProperties } from 'react';

// Geometric line icons, 20x20 viewBox, 1.6 stroke (BUILD_SPEC §4.5). Ported from proto-theme.jsx.
export const P_ICONS: Record<string, string> = {
  play: 'M6 4 L16 10 L6 16 Z',
  stop: 'M5.5 5.5 H14.5 V14.5 H5.5 Z',
  spark: 'M10 2 L11.8 8.2 L18 10 L11.8 11.8 L10 18 L8.2 11.8 L2 10 L8.2 8.2 Z',
  undo: 'M7 4 L3 8 L7 12 M3 8 H13 a4 4 0 0 1 0 8 H9',
  redo: 'M13 4 L17 8 L13 12 M17 8 H7 a4 4 0 0 0 0 8 H11',
  folder: 'M2.5 5 a1.5 1.5 0 0 1 1.5-1.5 H8 L10 6 H16 a1.5 1.5 0 0 1 1.5 1.5 V14.5 a1.5 1.5 0 0 1-1.5 1.5 H4 a1.5 1.5 0 0 1-1.5-1.5 Z',
  export: 'M10 13 V3 M6 7 L10 3 L14 7 M4 13 V16 H16 V13',
  search: 'M12.5 12.5 L17 17 M3 8.5 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0-11 0',
  plus: 'M10 4 V16 M4 10 H16',
  minus: 'M4 10 H16',
  chip: 'M6 6 H14 V14 H6 Z M8 6 V3 M12 6 V3 M8 17 V14 M12 17 V14 M6 8 H3 M6 12 H3 M17 8 H14 M17 12 H14',
  wire: 'M3 15 C7 15 7 5 11 5 L17 5 M14.5 2.5 L17 5 L14.5 7.5',
  check: 'M4 10.5 L8.5 15 L16 5.5',
  x: 'M5 5 L15 15 M15 5 L5 15',
  chevR: 'M7 4 L13 10 L7 16',
  chevL: 'M13 4 L7 10 L13 16',
  chevD: 'M4 7 L10 13 L16 7',
  code: 'M7 6 L3 10 L7 14 M13 6 L17 10 L13 14',
  clock: 'M10 5.5 V10 L13 12 M10 2.5 a7.5 7.5 0 1 0 0 15 a7.5 7.5 0 1 0 0-15',
  gear: 'M10 6.5 a3.5 3.5 0 1 0 0 7 a3.5 3.5 0 1 0 0-7 M10 2 V4 M10 16 V18 M2 10 H4 M16 10 H18 M4.3 4.3 L5.7 5.7 M14.3 14.3 L15.7 15.7 M15.7 4.3 L14.3 5.7 M5.7 14.3 L4.3 15.7',
  send: 'M3 10 L17 4 L12 17 L9.5 11 Z',
  copy: 'M7 7 H16 V16 H7 Z M4 13 V4 H13',
  doc: 'M5 2.5 H12 L15.5 6 V17.5 H5 Z M12 2.5 V6 H15.5',
  grid: 'M3 7.5 H17 M3 12.5 H17 M7.5 3 V17 M12.5 3 V17',
};

interface IconProps {
  name: string;
  size?: number;
  sw?: number;
  style?: CSSProperties;
  fill?: string;
}

export function Icon({ name, size = 16, sw = 1.6, style, fill = 'none' }: IconProps) {
  const d = P_ICONS[name] ?? '';
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" style={style} aria-hidden="true">
      <path
        d={d}
        fill={fill}
        stroke={fill === 'none' ? 'currentColor' : 'none'}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
