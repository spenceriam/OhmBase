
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
      width: 200,
      height: 280,
      pins: {
        digital: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
        analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
        power: ['5V', '3.3V', 'GND', 'GND', 'VIN', 'RESET', 'AREF'],
      },
      pinPositions: {
        'D0': { x: 92, y: 124 },
        'D1': { x: 92, y: 104 },
        'D2': { x: 92, y: 84 },
        'D3': { x: 92, y: 64 },
        'D4': { x: 92, y: 44 },
        'D5': { x: 92, y: 24 },
        'D6': { x: 92, y: 4 },
        'D7': { x: 92, y: -16 },
        'D8': { x: 92, y: -36 },
        'D9': { x: 92, y: -56 },
        'D10': { x: 92, y: -76 },
        'D11': { x: 92, y: -96 },
        'D12': { x: 92, y: -116 },
        'D13': { x: 92, y: -136 },
        'A0': { x: -92, y: 44 },
        'A1': { x: -92, y: 64 },
        'A2': { x: -92, y: 84 },
        'A3': { x: -92, y: 104 },
        'A4': { x: -92, y: 124 },
        'A5': { x: -92, y: 144 },
        'VIN': { x: -92, y: -26 },
        'GND': { x: -92, y: -6 },
        'GND2': { x: -92, y: 14 },
        '5V': { x: -92, y: 34 },
        '3.3V': { x: -92, y: 54 },
        'RESET': { x: -92, y: 74 },
        'AREF': { x: -92, y: 94 }
      },
      paletteSvg: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="5" width="16" height="14" rx="2" fill="#2A7F7E" stroke="#1A4A4A"/>
        <rect x="5" y="7" width="10" height="4" fill="#C0C0C0"/>
        <rect x="5" y="13" width="6" height="2" fill="#1A4A4A"/>
      </svg>`,
       svg: (props: any) => `
        <g id="${props.id}" data-type="arduino_uno">
          <rect x="-100" y="-140" width="200" height="280" fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>
          <rect x="-95" y="-120" width="35" height="50" fill="#C0C0C0" stroke="#808080" stroke-width="1"/>
          <text x="-77.5" y="-95" font-size="6" fill="#505050">USB</text>
          <rect x="-95" y="-50" width="25" height="30" fill="#000000" stroke="#303030" stroke-width="1" rx="3"/>
          <text x="0" y="-100" text-anchor="middle" font-size="20" font-weight="bold" fill="white">ARDUINO</text>
          <text x="0" y="-80" text-anchor="middle" font-size="16" fill="white">UNO</text>
          
          ${[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(i => `
            <rect x="85" y="${120 - (i * 20)}" width="15" height="8" fill="#1A1A1A" stroke="#000000"/>
            <circle cx="92" cy="${124 - (i * 20)}" r="2" fill="#C0C0C0" class="pin" data-pin="D${i}"/>
            <text x="80" y="${127 - (i * 20)}" text-anchor="end" font-size="8" fill="white">D${i}</text>
          `).join('')}
          
          ${[0,1,2,3,4,5].map(i => `
            <rect x="-100" y="${40 + (i * 20)}" width="15" height="8" fill="#1A1A1A" stroke="#000000"/>
            <circle cx="-92" cy="${44 + (i * 20)}" r="2" fill="#C0C0C0" class="pin" data-pin="A${i}"/>
            <text x="-85" y="${47 + (i * 20)}" text-anchor="start" font-size="8" fill="white">A${i}</text>
          `).join('')}
          
          <rect x="-100" y="-30" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="-26" r="2" fill="#C0C0C0" class="pin" data-pin="VIN"/>
          <text x="-85" y="-23" text-anchor="start" font-size="8" fill="white">VIN</text>
          
          <rect x="-100" y="-10" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="-6" r="2" fill="#C0C0C0" class="pin" data-pin="GND"/>
          <text x="-85" y="-3" text-anchor="start" font-size="8" fill="white">GND</text>
          
          <rect x="-100" y="10" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="14" r="2" fill="#C0C0C0" class="pin" data-pin="GND2"/>
          <text x="-85" y="17" text-anchor="start" font-size="8" fill="white">GND</text>

          <rect x="-100" y="30" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="34" r="2" fill="#C0C0C0" class="pin" data-pin="5V"/>
          <text x="-85" y="37" text-anchor="start" font-size="8" fill="white">5V</text>

          <rect x="-100" y="50" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="54" r="2" fill="#C0C0C0" class="pin" data-pin="3.3V"/>
          <text x="-85" y="57" text-anchor="start" font-size="6" fill="white">3.3V</text>
          
          <rect x="-100" y="70" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="74" r="2" fill="#C0C0C0" class="pin" data-pin="RESET"/>
          <text x="-85" y="77" text-anchor="start" font-size="6" fill="white">RST</text>
          
          <rect x="-100" y="90" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-92" cy="94" r="2" fill="#C0C0C0" class="pin" data-pin="AREF"/>
          <text x="-85" y="97" text-anchor="start" font-size="6" fill="white">AREF</text>
        </g>
      `,
    },
  },
  input: {
    button: {
      name: 'Push Button',
      width: 50,
      height: 50,
      pins: {
        main: ['1', '2']
      },
      pinPositions: {
        '1': {x: -30, y: 0},
        '2': {x: 30, y: 0}
      },
      paletteSvg: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="6" fill="#FF0000" stroke="#800000"/>
        <rect x="7" y="7" width="10" height="10" rx="2" stroke="#606060" fill="none" stroke-width="2"/>
      </svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="button">
          <rect x="-20" y="-20" width="40" height="40" fill="#606060" stroke="#000000" stroke-width="1.5" rx="4"/>
          <circle cx="0" cy="0" r="12" fill="#FF0000" stroke="#800000" stroke-width="1"/>
          <circle cx="0" cy="0" r="8" fill="#FF6666"/>
          <line x1="-20" y1="0" x2="-30" y2="0" stroke="#000000" stroke-width="2"/>
          <circle cx="-30" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="1"/>
          <line x1="20" y1="0" x2="30" y2="0" stroke="#000000" stroke-width="2"/>
          <circle cx="30" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="2"/>
          <text x="0" y="-28" text-anchor="middle" font-size="10" fill="#000000">BUTTON</text>
        </g>
      `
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
      paletteSvg: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="8" fill="#E9ECEF" stroke="#ADB5BD"/>
        <line x1="12" y1="12" x2="18" y2="6" stroke="#495057" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
      svg: `<g transform="translate(25, 25)">
              <circle cx="0" cy="0" r="20" fill="#F8F9FA" stroke="#DEE2E6" stroke-width="2"/>
              <circle cx="0" cy="0" r="15" fill="#E9ECEF" stroke="#ADB5BD" stroke-width="1"/>
              <line x1="0" y1="0" x2="0" y2="-15" stroke="#495057" stroke-width="2.5" stroke-linecap="round"/>
             </g>`
    },
  },
  output: {
    led: {
      name: 'LED',
      width: 40,
      height: 60,
      pins: {
        main: ['anode', 'cathode']
      },
      pinPositions: {
        'anode': {x: 0, y: -20},
        'cathode': {x: 0, y: 20}
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M 8 16 L 16 16 L 12 8 Z" fill="#DC3545" stroke="#000000" stroke-width="1.5" />
        <line x1="8" y1="16" x2="16" y2="16" stroke-width="2" stroke="#000000"/>
      </svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="led">
          <path d="M -10,-10 L 10,-10 L 0,10 Z" fill="${props.color || 'red'}" fill-opacity="0.7" stroke="#000000" stroke-width="1.5"/>
          <line x1="-10" y1="10" x2="10" y2="10" stroke="#000000" stroke-width="2"/>
          <line x1="15" y1="-5" x2="20" y2="-10" stroke="${props.color || 'red'}" stroke-width="1" opacity="0.5"/>
          <line x1="15" y1="0" x2="22" y2="0" stroke="${props.color || 'red'}" stroke-width="1" opacity="0.5"/>
          <line x1="15" y1="5" x2="20" y2="10" stroke="${props.color || 'red'}" stroke-width="1" opacity="0.5"/>
          <line x1="0" y1="-10" x2="0" y2="-20" stroke="#000000" stroke-width="2"/>
          <circle cx="0" cy="-20" r="2" fill="#C0C0C0" class="pin" data-pin="anode"/>
          <line x1="0" y1="10" x2="0" y2="20" stroke="#000000" stroke-width="2"/>
          <circle cx="0" cy="20" r="2" fill="#C0C0C0" class="pin" data-pin="cathode"/>
          <text x="5" y="-20" font-size="8" fill="#000000">+</text>
          <text x="5" y="23" font-size="8" fill="#000000">-</text>
        </g>
      `
    },
  },
  power: {
    battery_9v: {
      name: '9V Battery',
      width: 60,
      height: 100,
      pins: {
        main: ['positive', 'negative']
      },
      pinPositions: {
        'positive': {x: -9, y: -45},
        'negative': {x: 9, y: -45}
      },
      paletteSvg: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="7" y="6" width="10" height="12" rx="1" fill="#303030" stroke="#000000"/>
        <rect x="8" y="4" width="3" height="2" fill="#FF0000"/>
        <rect x="13" y="4" width="3" height="2" fill="#000000"/>
      </svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="battery_9v">
          <rect x="-25" y="-40" width="50" height="80" fill="#303030" stroke="#000000" stroke-width="2" rx="4"/>
          <text x="0" y="0" text-anchor="middle" font-size="16" fill="white" font-weight="bold">9V</text>
          <rect x="-15" y="-50" width="12" height="10" fill="#FF0000" rx="2"/>
          <circle cx="-9" cy="-45" r="2" fill="#C0C0C0" class="pin" data-pin="positive"/>
          <text x="-9" y="-55" text-anchor="middle" font-size="10" fill="white">+</text>
          <rect x="3" y="-50" width="12" height="10" fill="#000000" rx="2"/>
          <circle cx="9" cy="-45" r="2" fill="#C0C0C0" class="pin" data-pin="negative"/>
          <text x="9" y="-55" text-anchor="middle" font-size="10" fill="white">-</text>
        </g>
      `
    },
  },
  passive: {
    resistor: {
      name: 'Resistor',
      width: 70,
      height: 20,
      pins: {
        main: ['1', '2']
      },
      pinPositions: {
        '1': {x: -30, y: 0},
        '2': {x: 30, y: 0}
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="10" width="14" height="4" fill="#D2B48C" stroke="#000000" stroke-width="1"/>
      </svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="resistor">
          <rect x="-20" y="-8" width="40" height="16" fill="#D2B48C" stroke="#000000" stroke-width="1.5" rx="2"/>
          <line x1="-20" y1="0" x2="-30" y2="0" stroke="#000000" stroke-width="2"/>
          <line x1="20" y1="0" x2="30" y2="0" stroke="#000000" stroke-width="2"/>
          <circle cx="-30" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="1"/>
          <circle cx="30" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="2"/>
          <text x="0" y="-12" text-anchor="middle" font-size="10" fill="#000000">
            ${props.value || '220Ω'}
          </text>
        </g>
      `
    },
  },
};
