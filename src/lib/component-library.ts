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
      width: 180,
      height: 260,
      pins: {
        digital: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
        analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
        power: ['5V', '3.3V', 'GND', 'GND', 'VIN'],
        special: ['AREF', 'RESET']
      },
      pinPositions: {
        'D0': { x: 180, y: 244 }, 'D1': { x: 180, y: 226 }, 'D2': { x: 180, y: 208 }, 'D3': { x: 180, y: 190 }, 'D4': { x: 180, y: 172 }, 'D5': { x: 180, y: 154 }, 'D6': { x: 180, y: 136 }, 'D7': { x: 180, y: 118 },
        'D8': { x: 180, y: 100 }, 'D9': { x: 180, y: 82 }, 'D10': { x: 180, y: 64 }, 'D11': { x: 180, y: 46 }, 'D12': { x: 180, y: 28 }, 'D13': { x: 180, y: 10 },
        'A0': { x: 0, y: 170 }, 'A1': { x: 0, y: 188 }, 'A2': { x: 0, y: 206 }, 'A3': { x: 0, y: 224 }, 'A4': { x: 0, y: 242 }, 'A5': { x: 0, y: 260 },
        '5V': { x: 0, y: 112 }, '3.3V': { x: 0, y: 130 }, 'GND': { x: 0, y: 148 }, 'VIN': { x: 0, y: 94 }
      },
       svg: `<g class="component">
        <rect x="0" y="0" width="180" height="260" 
              fill="#2C5F7C" stroke="#1A3A4A" stroke-width="2" rx="8"/>
        <rect x="0" y="0" width="40" height="50" 
              fill="#C0C0C0" stroke="#808080"/>
        <rect x="0" y="60" width="30" height="30" 
              fill="#000000" rx="4"/>
        <text x="90" y="30" text-anchor="middle" 
              font-family="Arial" font-size="16" fill="white">Arduino</text>
        <text x="90" y="50" text-anchor="middle" 
              font-family="Arial" font-size="20" font-weight="bold" fill="white">UNO</text>
        ${[...Array(14)].map((_, i) => `
          <rect x="160" y="${10 + i * 18}" width="20" height="8" fill="#1A1A1A"/>
          <text x="155" y="${15 + i * 18}" text-anchor="end" font-size="8" fill="white">D${13-i}</text>
          <circle cx="170" cy="${14 + i * 18}" r="3" fill="#C0C0C0" class="pin" data-pin="D${13-i}"/>
        `).join('')}
        ${[...Array(6)].map((_, i) => `
          <rect x="0" y="${170 + i * 18}" width="20" height="8" fill="#1A1A1A"/>
          <text x="25" y="${175 + i * 18}" text-anchor="start" font-size="8" fill="white">A${i}</text>
          <circle cx="10" cy="${174 + i * 18}" r="3" fill="#C0C0C0" class="pin" data-pin="A${i}"/>
        `).join('')}
        <rect x="0" y="112" width="20" height="8" fill="#1A1A1A"/>
        <text x="25" y="117" text-anchor="start" font-size="8" fill="white">5V</text>
        <circle cx="10" cy="116" r="3" fill="#C0C0C0" class="pin" data-pin="5V"/>
        
        <rect x="0" y="130" width="20" height="8" fill="#1A1A1A"/>
        <text x="25" y="135" text-anchor="start" font-size="8" fill="white">3.3V</text>
        <circle cx="10" cy="134" r="3" fill="#C0C0C0" class="pin" data-pin="3.3V"/>
        
        <rect x="0" y="148" width="20" height="8" fill="#1A1A1A"/>
        <text x="25" y="153" text-anchor="start" font-size="8" fill="white">GND</text>
        <circle cx="10" cy="152" r="3" fill="#C0C0C0" class="pin" data-pin="GND"/>
        
        <rect x="0" y="94" width="20" height="8" fill="#1A1A1A"/>
        <text x="25" y="99" text-anchor="start" font-size="8" fill="white">VIN</text>
        <circle cx="10" cy="98" r="3" fill="#C0C0C0" class="pin" data-pin="VIN"/>
      </g>`
    },
  },
  input: {
    button: {
      name: 'Push Button',
      width: 40,
      height: 40,
      pins: {
        main: ['1', '2', '3', '4']
      },
      pinPositions: {
        '1': {x: -30, y: -10},
        '2': {x: -30, y: 10},
        '3': {x: 30, y: -10},
        '4': {x: 30, y: 10}
      },
      svg: (props: { id: string }) => `
      <g class="component">
        <rect x="-20" y="-20" width="40" height="40" 
              fill="#808080" stroke="#404040" stroke-width="2" rx="4"/>
        <circle cx="0" cy="0" r="12" fill="#C0C0C0" stroke="#808080" stroke-width="1"/>
        <circle cx="0" cy="0" r="8" fill="#E0E0E0"/>
        <line x1="-20" y1="-10" x2="-30" y2="-10" stroke="#404040" stroke-width="2"/>
        <circle cx="-30" cy="-10" r="2" fill="#C0C0C0" class="pin" data-pin="1"/>
        <line x1="-20" y1="10" x2="-30" y2="10" stroke="#404040" stroke-width="2"/>
        <circle cx="-30" cy="10" r="2" fill="#C0C0C0" class="pin" data-pin="2"/>
        <line x1="20" y1="-10" x2="30" y2="-10" stroke="#404040" stroke-width="2"/>
        <circle cx="30" cy="-10" r="2" fill="#C0C0C0" class="pin" data-pin="3"/>
        <line x1="20" y1="10" x2="30" y2="10" stroke="#404040" stroke-width="2"/>
        <circle cx="30" cy="10" r="2" fill="#C0C0C0" class="pin" data-pin="4"/>
      </g>`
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
      width: 40,
      height: 50,
      pins: {
        main: ['anode', 'cathode']
      },
      pinPositions: {
        'anode': {x: 20, y: 50},
        'cathode': {x: 20, y: 0}
      },
      colors: ['#FF1744', '#76FF03', '#2979FF', '#FFC400', '#FFFFFF'],
      defaultColor: '#FF1744',
      svg: (props: {color?: string, id?: string}) => `
      <g class="component">
        <ellipse cx="20" cy="25" rx="15" ry="18" 
                 fill="${props.color || 'red'}" fill-opacity="0.3" 
                 stroke="${props.color || 'red'}" stroke-width="2"/>
        <ellipse cx="20" cy="25" rx="10" ry="12" 
                 fill="${props.color || 'red'}"/>
        <circle cx="20" cy="25" r="25" fill="${props.color || 'red'}" opacity="0.1"/>
        <line x1="20" y1="43" x2="20" y2="50" stroke="#404040" stroke-width="2"/>
        <circle cx="20" cy="50" r="2" fill="#C0C0C0" class="pin" data-pin="anode"/>
        <line x1="20" y1="7" x2="20" y2="0" stroke="#404040" stroke-width="2"/>
        <circle cx="20" cy="0" r="2" fill="#C0C0C0" class="pin" data-pin="cathode"/>
        <line x1="5" y1="35" x2="5" y2="15" stroke="${props.color || 'red'}" stroke-width="1"/>
      </g>
      `,
      requiresResistor: true,
      defaultResistor: '220Ω'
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
        'positive': {x: 18, y: -5},
        'negative': {x: 42, y: -5}
      },
      svg: `
      <g class="component">
        <rect x="0" y="0" width="60" height="100" 
              fill="#404040" stroke="#000000" stroke-width="2" rx="4"/>
        <rect x="8" y="-10" width="15" height="10" fill="#DC3545" rx="2"/>
        <circle cx="15.5" cy="-5" r="2" fill="#C0C0C0" class="pin" data-pin="positive"/>
        <rect x="37" y="-10" width="15" height="10" fill="#000000" rx="2"/>
        <circle cx="44.5" cy="-5" r="2" fill="#C0C0C0" class="pin" data-pin="negative"/>
        <text x="30" y="50" text-anchor="middle" font-size="16" fill="white">9V</text>
        <text x="30" y="70" text-anchor="middle" font-size="10" fill="white">BATTERY</text>
      </g>`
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
        '1': {x: 5, y: 10},
        '2': {x: 65, y: 10}
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      svg: (props: {value?: string}) => `
      <g class="component">
        <rect x="15" y="4" width="40" height="12" 
              fill="#8B7355" stroke="#5A4A3A" stroke-width="1" rx="2"/>
        <rect x="20" y="4" width="3" height="12" fill="#FF0000"/>
        <rect x="25" y="4" width="3" height="12" fill="#FF0000"/>
        <rect x="30" y="4" width="3" height="12" fill="#A52A2A"/>
        <rect x="47" y="4" width="3" height="12" fill="#FFD700"/>
        <line x1="15" y1="10" x2="5" y2="10" stroke="#404040" stroke-width="2"/>
        <line x1="55" y1="10" x2="65" y2="10" stroke="#404040" stroke-width="2"/>
        <circle cx="5" cy="10" r="2" fill="#C0C0C0" class="pin" data-pin="1"/>
        <circle cx="65" cy="10" r="2" fill="#C0C0C0" class="pin" data-pin="2"/>
        <text x="35" y="-2" text-anchor="middle" font-size="9" fill="#404040">
          ${props.value || '220Ω'}
        </text>
      </g>
      `
    },
  },
};
