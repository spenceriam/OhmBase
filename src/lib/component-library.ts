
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
        'D0': { x: 100, y: 125 }, 'D1': { x: 100, y: 107 }, 'D2': { x: 100, y: 89 }, 'D3': { x: 100, y: 71 }, 
        'D4': { x: 100, y: 53 }, 'D5': { x: 100, y: 35 }, 'D6': { x: 100, y: 17 }, 'D7': { x: 100, y: -1 },
        'D8': { x: 100, y: -19 }, 'D9': { x: 100, y: -37 }, 'D10': { x: 100, y: -55 }, 'D11': { x: 100, y: -73 },
        'D12': { x: 100, y: -91 }, 'D13': { x: 100, y: -109 },
        'A0': { x: -100, y: 25 }, 'A1': { x: -100, y: 45 }, 'A2': { x: -100, y: 65 }, 
        'A3': { x: -100, y: 85 }, 'A4': { x: -100, y: 105 }, 'A5': { x: -100, y: 125 },
        'VIN': { x: -100, y: -5 }, 'GND': { x: -100, y: -25 }, 'GND2': { x: -100, y: -25 }, '5V': { x: -100, y: -45 },
        '3.3V': { x: -100, y: 5 }, 'RESET': { x: -100, y: 15 }, 'AREF': { x: -100, y: -65 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#2A7F7E" stroke="#1A4A4A"/><rect x="6" y="8" width="12" height="3" fill="#1A4A4A"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="arduino_uno">
          <rect x="-100" y="-140" width="200" height="280" fill="#2A6B7C" stroke="#1A4A4A" stroke-width="2" rx="8"/>
          <rect x="-100" y="-100" width="40" height="60" fill="#C0C0C0" stroke="#808080" stroke-width="2"/>
          <text x="-80" y="-70" font-size="8" fill="#000">USB</text>
          <circle cx="-75" cy="-20" r="12" fill="#000000" stroke="#333" stroke-width="2"/>
          <text x="0" y="-100" text-anchor="middle" font-size="18" fill="white" font-weight="bold">ARDUINO</text>
          <text x="0" y="-80" text-anchor="middle" font-size="14" fill="white">UNO</text>
          
          ${[...Array(14)].map((_, i) => `
            <g>
              <rect x="80" y="${-114 + (i * 18)}" width="20" height="10" fill="#000000" stroke="#333"/>
              <text x="75" y="${-106 + (i * 18)}" text-anchor="end" font-size="10" fill="white" font-weight="bold">D${13-i}</text>
              <circle cx="90" cy="${-109 + (i * 18)}" r="3" fill="#FFD700" class="pin-connector" data-pin="D${13-i}"/>
            </g>
          `).join('')}

          ${[...Array(6)].map((_, i) => `
          <g>
            <rect x="-100" y="${20 + (i * 20)}" width="20" height="10" fill="#000000"/>
            <text x="-75" y="${28 + (i * 20)}" font-size="10" fill="white">A${i}</text>
            <circle cx="-90" cy="${25 + (i * 20)}" r="3" fill="#FFD700" class="pin-connector" data-pin="A${i}"/>
          </g>
          `).join('')}
          
          <g>
            <rect x="-100" y="-50" width="20" height="10" fill="#000000"/>
            <text x="-75" y="-42" font-size="10" fill="white">5V</text>
            <circle cx="-90" cy="-45" r="3" fill="#FFD700" class="pin-connector" data-pin="5V"/>
          </g>
          <g>
            <rect x="-100" y="-30" width="20" height="10" fill="#000000"/>
            <text x="-75" y="-22" font-size="10" fill="white">GND</text>
            <circle cx="-90" cy="-25" r="3" fill="#FFD700" class="pin-connector" data-pin="GND"/>
          </g>
          <g>
            <rect x="-100" y="-10" width="20" height="10" fill="#000000"/>
            <text x="-75" y="-2" font-size="10" fill="white">VIN</text>
            <circle cx="-90" cy="-5" r="3" fill="#FFD700" class="pin-connector" data-pin="VIN"/>
          </g>
           <g>
            <rect x="-100" y="0" width="20" height="10" fill="#000000"/>
            <text x="-75" y="8" font-size="8" fill="white">3.3V</text>
            <circle cx="-90" cy="5" r="3" fill="#FFD700" class="pin-connector" data-pin="3.3V"/>
          </g>
           <g>
            <rect x="-100" y="10" width="20" height="10" fill="#000000"/>
            <text x="-75" y="18" font-size="8" fill="white">RST</text>
            <circle cx="-90" cy="15" r="3" fill="#FFD700" class="pin-connector" data-pin="RESET"/>
          </g>
          <g>
            <rect x="-100" y="-70" width="20" height="10" fill="#000000"/>
            <text x="-75" y="-62" font-size="8" fill="white">AREF</text>
            <circle cx="-90" cy="-65" r="3" fill="#FFD700" class="pin-connector" data-pin="AREF"/>
          </g>
          
          <text x="0" y="160" text-anchor="middle" font-size="12" fill="white" font-weight="bold">Arduino UNO</text>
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
        '1': { x: 0, y: 25 },
        '2': { x: 50, y: 25 }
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
        'VCC': { x: 10, y: 50 },
        'WIPER': { x: 25, y: 50 },
        'GND': { x: 40, y: 50 }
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
      width: 65,
      height: 75,
      pins: {
        main: ['anode', 'cathode']
      },
      pinPositions: {
        'anode': { x: 32.5, y: 0 },
        'cathode': { x: 32.5, y: 60 }
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any) => {
        const color = props.color || '#DC3545';
        return `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="led">
          <circle cx="32.5" cy="30" r="25" fill="${color}" opacity="0.2"/>
          <path d="M 17.5,15 L 47.5,15 L 32.5,45 Z" 
                fill="${color}" fill-opacity="0.8" 
                stroke="#000000" stroke-width="2"/>
          
          <line x1="17.5" y1="45" x2="47.5" y2="45" 
                stroke="#000000" stroke-width="3"/>
          
          <path d="M 52.5,20 L 62.5,10 M 52.5,30 L 64.5,30 M 52.5,40 L 62.5,50" 
                stroke="${color}" stroke-width="2" opacity="0.6"/>
          
          <line x1="32.5" y1="15" x2="32.5" y2="0" stroke="#000000" stroke-width="2"/>
          <circle cx="32.5" cy="0" r="3" fill="#FFD700" class="pin-connector" data-pin="anode"/>
          <text x="42.5" y="0" font-size="10" fill="#000">+</text>
          
          <line x1="32.5" y1="45" x2="32.5" y2="60" stroke="#000000" stroke-width="2"/>
          <circle cx="32.5" cy="60" r="3" fill="#FFD700" class="pin-connector" data-pin="cathode"/>
          <text x="42.5" y="60" font-size="10" fill="#000">−</text>
          
          <text x="32.5" y="75" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">${(props.color || '').toUpperCase()} LED</text>
        </g>
      `}
    },
  },
  power: {
    battery_9v: {
      name: '9V Battery',
      width: 60,
      height: 120,
      pins: {
        main: ['positive', 'negative']
      },
      pinPositions: {
        'positive': { x: 12, y: 0 },
        'negative': { x: 48, y: 0 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="10" height="8" fill="#303030"/><rect x="16" y="10" width="2" height="4" fill="#303030"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="battery_9v">
          <rect x="0" y="10" width="60" height="100" 
                fill="#303030" stroke="#000000" stroke-width="2" rx="4"/>
          
          <rect x="5" y="15" width="50" height="30" fill="#FFB300"/>
          <text x="30" y="35" text-anchor="middle" font-size="20" fill="#000" font-weight="bold">9V</text>
          
          <rect x="5" y="0" width="15" height="10" fill="#FF0000"/>
          <circle cx="12" cy="5" r="3" fill="#FFD700" class="pin-connector" data-pin="positive"/>
          <text x="12" y="-5" text-anchor="middle" font-size="12" fill="#FF0000" font-weight="bold">+</text>
          
          <rect x="40" y="0" width="15" height="10" fill="#000000"/>
          <circle cx="48" cy="5" r="3" fill="#FFD700" class="pin-connector" data-pin="negative"/>
          <text x="48" y="-5" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">−</text>
          
          <text x="30" y="120" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">9V Battery</text>
        </g>
      `
    },
  },
  passive: {
    resistor: {
      name: 'Resistor',
      width: 80,
      height: 45,
      pins: {
        main: ['1', '2']
      },
      pinPositions: {
        '1': { x: 0, y: 20 },
        '2': { x: 80, y: 20 }
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="10" width="12" height="4" fill="#D2B48C" stroke="#8B4513"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="resistor">
          <line x1="0" y1="20" x2="15" y2="20" stroke="#000000" stroke-width="2"/>
          <rect x="15" y="10" width="50" height="20" 
                fill="#8B7355" stroke="#000000" stroke-width="2" rx="3"/>
          
          <rect x="20" y="10" width="5" height="20" fill="#FF0000"/>
          <rect x="28" y="10" width="5" height="20" fill="#FF0000"/>
          <rect x="36" y="10" width="5" height="20" fill="#A52A2A"/>
          <rect x="55" y="10" width="5" height="20" fill="#FFD700"/>
          
          <line x1="65" y1="20" x2="80" y2="20" stroke="#000000" stroke-width="2"/>
          
          <circle cx="0" cy="20" r="3" fill="#FFD700" class="pin-connector" data-pin="1"/>
          <circle cx="80" cy="20" r="3" fill="#FFD700" class="pin-connector" data-pin="2"/>
          
          <text x="40" y="5" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">RESISTOR</text>
          <text x="40" y="45" text-anchor="middle" font-size="10" fill="#000">${props.value || '220Ω'}</text>
        </g>
      `
    },
  },
};

    
