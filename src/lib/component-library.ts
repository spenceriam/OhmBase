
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
        power: ['5V', '3.3V', 'GND', 'GND2', 'VIN', 'RESET', 'AREF'],
      },
      pinPositions: {
        'D0': { x: 100, y: 124 }, 'D1': { x: 100, y: 104 }, 'D2': { x: 100, y: 84 }, 'D3': { x: 100, y: 64 }, 
        'D4': { x: 100, y: 44 }, 'D5': { x: 100, y: 24 }, 'D6': { x: 100, y: 4 }, 'D7': { x: 100, y: -16 },
        'D8': { x: 100, y: -36 }, 'D9': { x: 100, y: -56 }, 'D10': { x: 100, y: -76 }, 'D11': { x: 100, y: -96 },
        'D12': { x: 100, y: -116 }, 'D13': { x: 100, y: -136 },
        'A0': { x: -100, y: 44 }, 'A1': { x: -100, y: 64 }, 'A2': { x: -100, y: 84 }, 
        'A3': { x: -100, y: 104 }, 'A4': { x: -100, y: 124 }, 'A5': { x: -100, y: 144 },
        'VIN': { x: -100, y: -26 }, 'GND': { x: -100, y: -6 }, 'GND2': { x: -100, y: 14 }, '5V': { x: -100, y: 34 },
        '3.3V': { x: -100, y: 54 }, 'RESET': { x: -100, y: 74 }, 'AREF': { x: -100, y: 94 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#2A7F7E" stroke="#1A4A4A"/><rect x="6" y="8" width="12" height="3" fill="#1A4A4A"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="arduino_uno">
          <rect x="-100" y="-140" width="200" height="280" fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>
          <rect x="-100" y="-120" width="35" height="50" fill="#C0C0C0" stroke="#808080" stroke-width="1"/>
          <text x="-82.5" y="-95" font-size="6" fill="#505050">USB</text>
          <rect x="-100" y="-50" width="25" height="30" fill="#000000" stroke="#303030" stroke-width="1" rx="3"/>
          <text x="0" y="-100" text-anchor="middle" font-size="20" font-weight="bold" fill="white">ARDUINO</text>
          <text x="0" y="-80" text-anchor="middle" font-size="16" fill="white">UNO</text>
          
          ${[...Array(14).keys()].map(i => `
            <rect x="85" y="${120 - (i * 20)}" width="15" height="8" fill="#1A1A1A" stroke="#000000"/>
            <circle cx="100" cy="${124 - (i * 20)}" r="2" fill="#C0C0C0" class="pin" data-pin="D${i}"/>
            <text x="80" y="${127 - (i * 20)}" text-anchor="end" font-size="8" fill="white">D${i}</text>
          `).join('')}
          
          ${[...Array(6).keys()].map(i => `
            <rect x="-100" y="${40 + (i * 20)}" width="15" height="8" fill="#1A1A1A" stroke="#000000"/>
            <circle cx="-100" cy="${44 + (i * 20)}" r="2" fill="#C0C0C0" class="pin" data-pin="A${i}"/>
            <text x="-80" y="${47 + (i * 20)}" text-anchor="start" font-size="8" fill="white">A${i}</text>
          `).join('')}

          <rect x="-100" y="-30" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="-26" r="2" fill="#C0C0C0" class="pin" data-pin="VIN"/>
          <text x="-80" y="-23" text-anchor="start" font-size="8" fill="white">VIN</text>
          <rect x="-100" y="-10" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="-6" r="2" fill="#C0C0C0" class="pin" data-pin="GND"/>
          <text x="-80" y="-3" text-anchor="start" font-size="8" fill="white">GND</text>
          <rect x="-100" y="10" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="14" r="2" fill="#C0C0C0" class="pin" data-pin="GND2"/>
          <text x="-80" y="17" text-anchor="start" font-size="8" fill="white">GND</text>
          <rect x="-100" y="30" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="34" r="2" fill="#C0C0C0" class="pin" data-pin="5V"/>
          <text x="-80" y="37" text-anchor="start" font-size="8" fill="white">5V</text>
          <rect x="-100" y="50" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="54" r="2" fill="#C0C0C0" class="pin" data-pin="3.3V"/>
          <text x="-80" y="57" text-anchor="start" font-size="6" fill="white">3.3V</text>
          <rect x="-100" y="70" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="74" r="2" fill="#C0C0C0" class="pin" data-pin="RESET"/>
          <text x="-80" y="77" text-anchor="start" font-size="6" fill="white">RST</text>
          <rect x="-100" y="90" width="15" height="8" fill="#1A1A1A"/>
          <circle cx="-100" cy="94" r="2" fill="#C0C0C0" class="pin" data-pin="AREF"/>
          <text x="-80" y="97" text-anchor="start" font-size="6" fill="white">AREF</text>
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
        '1': {x: 0, y: 25},
        '2': {x: 50, y: 25}
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#606060"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="button">
          <rect x="5" y="5" width="40" height="40" fill="#606060" stroke="#000000" stroke-width="1.5" rx="4"/>
          <circle cx="25" cy="25" r="12" fill="#FF0000" stroke="#800000" stroke-width="1"/>
          <circle cx="25" cy="25" r="8" fill="#FF6666"/>
          <line x1="5" y1="25" x2="0" y2="25" stroke="#000000" stroke-width="2"/>
          <circle cx="0" cy="25" r="2" fill="#C0C0C0" class="pin" data-pin="1"/>
          <line x1="45" y1="25" x2="50" y2="25" stroke="#000000" stroke-width="2"/>
          <circle cx="50" cy="25" r="2" fill="#C0C0C0" class="pin" data-pin="2"/>
          <text x="25" y="-5" text-anchor="middle" font-size="10" fill="#000000">BUTTON</text>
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
        'VCC': {x: 10, y: 50},
        'WIPER': {x: 25, y: 50},
        'GND': {x: 40, y: 50}
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="#606060" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#606060"/></svg>`,
      svg: `<g>
              <circle cx="25" cy="25" r="20" fill="#F8F9FA" stroke="#DEE2E6" stroke-width="2"/>
              <circle cx="25" cy="25" r="15" fill="#E9ECEF" stroke="#ADB5BD" stroke-width="1"/>
              <line x1="25" y1="25" x2="25" y2="10" stroke="#495057" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="10" cy="50" r="2" fill="#C0C0C0" class="pin" data-pin="VCC"/>
              <circle cx="25" cy="50" r="2" fill="#C0C0C0" class="pin" data-pin="WIPER"/>
              <circle cx="40" cy="50" r="2" fill="#C0C0C0" class="pin" data-pin="GND"/>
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
        'anode': {x: 20, y: 0},
        'cathode': {x: 20, y: 60}
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="led">
          <path d="M 10,10 L 30,10 L 20,30 Z" fill="${props.color || 'red'}" fill-opacity="0.7" stroke="#000000" stroke-width="1.5"/>
          <line x1="10" y1="30" x2="30" y2="30" stroke="#000000" stroke-width="2"/>
          <line x1="35" y1="15" x2="40" y2="10" stroke="${props.color || 'red'}" stroke-width="1" opacity="0.5"/>
          <line x1="35" y1="20" x2="42" y2="20" stroke="${props.color || 'red'}" stroke-width="1" opacity="0.5"/>
          <line x1="35" y1="25" x2="40" y2="30" stroke="${props.color || 'red'}" stroke-width="1" opacity="0.5"/>
          <line x1="20" y1="10" x2="20" y2="0" stroke="#000000" stroke-width="2"/>
          <circle cx="20" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="anode"/>
          <line x1="20" y1="30" x2="20" y2="60" stroke="#000000" stroke-width="2"/>
          <circle cx="20" cy="60" r="2" fill="#C0C0C0" class="pin" data-pin="cathode"/>
          <text x="25" y="0" font-size="8" fill="#000000">+</text>
          <text x="25" y="63" font-size="8" fill="#000000">-</text>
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
        'positive': {x: 21, y: 0},
        'negative': {x: 39, y: 0}
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="10" height="8" fill="#303030"/><rect x="16" y="10" width="2" height="4" fill="#303030"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="battery_9v">
          <rect x="5" y="10" width="50" height="80" fill="#303030" stroke="#000000" stroke-width="2" rx="4"/>
          <text x="30" y="50" text-anchor="middle" font-size="16" fill="white" font-weight="bold">9V</text>
          <rect x="15" y="0" width="12" height="10" fill="#FF0000" rx="2"/>
          <circle cx="21" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="positive"/>
          <text x="21" y="-5" text-anchor="middle" font-size="10" fill="white">+</text>
          <rect x="33" y="0" width="12" height="10" fill="#000000" rx="2"/>
          <circle cx="39" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="negative"/>
          <text x="39" y="-5" text-anchor="middle" font-size="10" fill="white">-</text>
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
        '1': {x: 0, y: 10},
        '2': {x: 70, y: 10}
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="10" width="12" height="4" fill="#D2B48C" stroke="#8B4513"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="resistor">
          <line x1="0" y1="10" x2="15" y2="10" stroke="#000000" stroke-width="2"/>
          <rect x="15" y="2" width="40" height="16" fill="#D2B48C" stroke="#000000" stroke-width="1.5" rx="2"/>
          <line x1="55" y1="10" x2="70" y2="10" stroke="#000000" stroke-width="2"/>
          <circle cx="0" cy="10" r="2" fill="#C0C0C0" class="pin" data-pin="1"/>
          <circle cx="70" cy="10" r="2" fill="#C0C0C0" class="pin" data-pin="2"/>
          <text x="35" y="-2" text-anchor="middle" font-size="10" fill="#000000">
            ${props.value || '220Ω'}
          </text>
        </g>
      `
    },
  },
};
