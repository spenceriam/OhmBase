import type { ComponentSpec } from './types';

type ComponentLibrary = {
  boards: Record<string, ComponentSpec>;
  input: Record<string, ComponentSpec>;
  output: Record<string, ComponentSpec>;
  power: Record<string, ComponentSpec>;
  passive: Record<string, ComponentSpec>;
};

export const componentLibrary: ComponentLibrary = {
  boards: {
    arduino_uno: {
      name: 'Arduino Uno',
      width: 213,
      height: 160,
      pins: {
        digital: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
        analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
        power: ['5V', '3.3V', 'GND', 'GND', 'VIN'],
        special: ['AREF', 'RESET']
      },
      pinPositions: {
        'D13': { x: 147, y: 30 }, 'D12': { x: 133, y: 30 }, 'D11': { x: 119, y: 30 }, 'D10': { x: 105, y: 30 }, 'D9': { x: 91, y: 30 }, 'D8': { x: 77, y: 30 },
        'D7': { x: 57, y: 30 }, 'D6': { x: 43, y: 30 }, 'D5': { x: 29, y: 30 }, 'D4': { x: 15, y: 30 }, 'D3': { x: 1, y: 30 }, 'D2': { x: -13, y: 30 },
        'D1': { x: 187, y: 30 }, 'D0': { x: 173, y: 30 },
        'A0': { x: 119, y: 130 }, 'A1': { x: 133, y: 130 }, 'A2': { x: 147, y: 130 }, 'A3': { x: 161, y: 130 }, 'A4': { x: 175, y: 130 }, 'A5': { x: 189, y: 130 },
        '5V': { x: 89, y: 130 }, '3.3V': { x: 75, y: 130 }, 'GND': { x: 61, y: 130 }, 'VIN': { x: 47, y: 130 },
        'RESET': { x: 61, y: 30}, 'AREF': { x: 67, y: 30}
      },
      svg: `<rect width="213" height="160" fill="#00979D" rx="4"/>
            <rect x="15" y="40" width="183" height="50" fill="#006C71" rx="2"/>
            <rect x="55" y="48" width="100" height="34" fill="#333" rx="2"/>
            <text x="105" y="65" fill="white" font-size="10" text-anchor="middle">ATmega328P</text>
            <rect x="155" y="98" width="30" height="30" fill="#AAA" rx="2"/>
            <text x="170" y="113" fill="black" font-size="8" text-anchor="middle">USB</text>
            <text x="106" y="15" fill="white" font-size="12" font-weight="bold" text-anchor="middle">ARDUINO UNO</text>`
    },
  },
  input: {
    button: {
      name: 'Push Button',
      width: 40,
      height: 40,
      pins: {
        main: ['1', '2']
      },
      pinPositions: {
        '1': {x: 10, y: 20},
        '2': {x: 30, y: 20}
      },
      svg: `<rect x="2" y="2" width="36" height="36" fill="#fff" stroke="#333" stroke-width="2" rx="4"/>
            <circle cx="20" cy="20" r="12" fill="#E0E0E0" stroke="#333" stroke-width="1.5"/>
            <circle cx="20" cy="20" r="8" fill="#D32F2F"/>`
    },
    potentiometer: {
      name: 'Potentiometer',
      width: 50,
      height: 50,
      pins: {
        main: ['VCC', 'WIPER', 'GND']
      },
      pinPositions: {
        'VCC': {x: 10, y: 45},
        'WIPER': {x: 25, y: 45},
        'GND': {x: 40, y: 45}
      },
      svg: `<circle cx="25" cy="25" r="20" fill="#fff" stroke="#333" stroke-width="2"/>
            <circle cx="25" cy="25" r="15" fill="#F5F5F5" stroke="#666" stroke-width="1"/>
            <line x1="25" y1="25" x2="25" y2="10" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>`
    },
  },
  output: {
    led: {
      name: 'LED',
      width: 30,
      height: 40,
      pins: {
        main: ['anode', 'cathode']
      },
      pinPositions: {
        'anode': {x: 20, y: 38},
        'cathode': {x: 10, y: 38}
      },
      colors: ['#FF1744', '#76FF03', '#2979FF', '#FFC400', '#FFFFFF'],
      defaultColor: '#FF1744', // red
      svg: (props: {color?: string}) => `
        <rect x="1" y="1" width="28" height="38" fill="none"/>
        <path d="M10 38 L10 28 M20 38 L20 28" stroke="#666" stroke-width="2"/>
        <ellipse cx="15" cy="15" rx="13" ry="13" fill="${props.color || '#FF1744'}" stroke="#333" stroke-width="1.5" />
        <path d="M8 12 l 4 -4 M12 12 l 4 -4" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.5" />
      `,
      requiresResistor: true,
      defaultResistor: '220Ω'
    },
  },
  power: {
    battery_9v: {
      name: '9V Battery',
      width: 40,
      height: 60,
      pins: {
        main: ['positive', 'negative']
      },
      pinPositions: {
        'positive': {x: 15, y: 10},
        'negative': {x: 25, y: 10}
      },
      svg: `<rect width="40" height="60" fill="#fff" stroke="#333" stroke-width="2" rx="2"/>
            <text x="20" y="40" font-size="10" fill="#333" text-anchor="middle" font-weight="bold">9V</text>
            <rect x="12" y="2" width="6" height="8" fill="#9E9E9E" stroke="#333" stroke-width="1.5"/>
            <rect x="22" y="2" width="6" height="8" fill="#333" stroke="#000" stroke-width="1.5"/>
            <path d="M15 2 L15 0 M25 2 L25 0" stroke-width="1" stroke="#333"/>
            `
    },
  },
  passive: {
    resistor: {
      name: 'Resistor',
      width: 80,
      height: 24,
      pins: {
        main: ['1', '2']
      },
      pinPositions: {
        '1': {x: 4, y: 12},
        '2': {x: 76, y: 12}
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      svg: (props: {value?: string}) => `
        <line x1="0" y1="12" x2="15" y2="12" stroke="#333" stroke-width="2"/>
        <line x1="65" y1="12" x2="80" y2="12" stroke="#333" stroke-width="2"/>
        <rect x="15" y="4" width="50" height="16" fill="#B2EBF2" rx="4" stroke="#333" stroke-width="1.5"/>
        <line x1="25" y1="4" x2="25" y2="20" stroke="#FF5722" stroke-width="2"/>
        <line x1="35" y1="4" x2="35" y2="20" stroke="#FFC107" stroke-width="2"/>
        <line x1="45" y1="4" x2="45" y2="20" stroke="#4CAF50" stroke-width="2"/>
        <line x1="55" y1="4" x2="55" y2="20" stroke="#795548" stroke-width="2"/>
        <text x="40" y="16" fill="#333" font-size="10" text-anchor="middle">${props.value || '220Ω'}</text>
      `
    },
  },
};
