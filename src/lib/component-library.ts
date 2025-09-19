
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
      width: 220,
      height: 300,
      pins: {
        digital: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
        analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
        power: ['5V', '3.3V', 'GND', 'VIN'],
      },
      pinPositions: {
        'D0': { x: 100, y: 135 },
        'D1': { x: 100, y: 115 },
        'D2': { x: 100, y: 95 },
        'D3': { x: 100, y: 75 },
        'D4': { x: 100, y: 55 },
        'D5': { x: 100, y: 35 },
        'D6': { x: 100, y: 15 },
        'D7': { x: 100, y: -5 },
        'D8': { x: 100, y: -25 },
        'D9': { x: 100, y: -45 },
        'D10': { x: 100, y: -65 },
        'D11': { x: 100, y: -85 },
        'D12': { x: 100, y: -105 },
        'D13': { x: 100, y: -125 },
        'A0': { x: -100, y: 55 },
        'A1': { x: -100, y: 75 },
        'A2': { x: -100, y: 95 },
        'A3': { x: -100, y: 115 },
        'A4': { x: -100, y: 135 },
        'A5': { x: -100, y: 155 },
        '5V': { x: -100, y: -15 },
        '3.3V': { x: -100, y: 5 },
        'GND': { x: -100, y: 25 },
        'VIN': { x: -100, y: 45 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#2A7F7E" stroke="#1A4A4A"/><rect x="6" y="8" width="12" height="3" fill="#1A4A4A"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="arduino_uno">
          <rect x="-110" y="-150" width="220" height="300" fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>
          <rect x="-110" y="-130" width="40" height="55" fill="#C0C0C0" stroke="#808080" stroke-width="2"/>
          <text x="-90" y="-103" font-size="8" fill="#505050">USB</text>
          <rect x="-110" y="-60" width="30" height="35" fill="#000000" stroke="#303030" stroke-width="2" rx="4"/>
          <text x="0" y="-110" text-anchor="middle" font-size="22" font-weight="bold" fill="white">ARDUINO</text>
          <text x="0" y="-85" text-anchor="middle" font-size="18" fill="white">UNO</text>
          
          ${[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map((pin, i) => `
            <g>
              <rect x="90" y="${130 - (i * 20)}" width="20" height="10" 
                    fill="#1A1A1A" stroke="#000000"/>
              <circle cx="100" cy="${135 - (i * 20)}" r="3" fill="#FFD700" 
                      class="pin-connector" data-pin="D${pin}"/>
              <text x="85" y="${138 - (i * 20)}" text-anchor="end" 
                    font-size="10" fill="white" font-weight="bold">D${pin}</text>
            </g>
          `).join('')}
          
          ${[0,1,2,3,4,5].map((pin, i) => `
            <g>
              <rect x="-110" y="${50 + (i * 20)}" width="20" height="10" fill="#1A1A1A" stroke="#000000"/>
              <circle cx="-100" cy="${55 + (i * 20)}" r="3" fill="#FFD700" class="pin-connector" data-pin="A${pin}"/>
              <text x="-85" y="${58 + (i * 20)}" text-anchor="start" font-size="10" fill="white" font-weight="bold">A${pin}</text>
            </g>
          `).join('')}
          
          <g>
            <rect x="-110" y="-20" width="20" height="10" fill="#1A1A1A"/>
            <circle cx="-100" cy="-15" r="3" fill="#FFD700" class="pin-connector" data-pin="5V"/>
            <text x="-85" y="-12" text-anchor="start" font-size="10" fill="white">5V</text>
          </g>
          <g>
            <rect x="-110" y="0" width="20" height="10" fill="#1A1A1A"/>
            <circle cx="-100" cy="5" r="3" fill="#FFD700" class="pin-connector" data-pin="3.3V"/>
            <text x="-85" y="8" text-anchor="start" font-size="9" fill="white">3.3V</text>
          </g>
          <g>
            <rect x="-110" y="20" width="20" height="10" fill="#1A1A1A"/>
            <circle cx="-100" cy="25" r="3" fill="#FFD700" class="pin-connector" data-pin="GND"/>
            <text x="-85" y="28" text-anchor="start" font-size="10" fill="white">GND</text>
          </g>
          <g>
            <rect x="-110" y="40" width="20" height="10" fill="#1A1A1A"/>
            <circle cx="-100" cy="45" r="3" fill="#FFD700" class="pin-connector" data-pin="VIN"/>
            <text x="-85" y="48" text-anchor="start" font-size="10" fill="white">VIN</text>
          </g>
          
          <text x="0" y="165" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">Arduino UNO</text>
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
          <circle cx="0" cy="25" r="2" fill="#FFD700" class="pin" data-pin="1"/>
          <line x1="45" y1="25" x2="50" y2="25" stroke="#000000" stroke-width="2"/>
          <circle cx="50" cy="25" r="2" fill="#FFD700" class="pin" data-pin="2"/>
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
              <circle cx="10" cy="50" r="2" fill="#FFD700" class="pin" data-pin="VCC"/>
              <circle cx="25" cy="50" r="2" fill="#FFD700" class="pin" data-pin="WIPER"/>
              <circle cx="40" cy="50" r="2" fill="#FFD700" class="pin" data-pin="GND"/>
             </g>`
    },
  },
  output: {
    led: {
      name: 'LED',
      width: 50,
      height: 60,
      pins: {
        main: ['anode', 'cathode']
      },
      pinPositions: {
        'anode': { x: 0, y: -30 },
        'cathode': { x: 0, y: 30 }
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="led">
          <path d="M -15,-15 L 15,-15 L 0,15 Z"
                fill="${props?.color || 'red'}" fill-opacity="0.7"
                stroke="#000000" stroke-width="2"/>
          <line x1="-15" y1="15" x2="15" y2="15"
                stroke="#000000" stroke-width="3"/>
          <g stroke="${props?.color || 'red'}" stroke-width="1.5" fill="none">
            <path d="M 18,-10 L 28,-20 M 23,-20 L 28,-20 L 28,-15"/>
            <path d="M 18,0 L 28,-10 M 23,-10 L 28,-10 L 28,-5"/>
          </g>
          <circle cx="0" cy="0" r="25" fill="${props?.color || 'red'}" opacity="0.15"/>
          <line x1="0" y1="-15" x2="0" y2="-30" stroke="#808080" stroke-width="2"/>
          <circle cx="0" cy="-30" r="3" fill="#FFD700" class="pin-connector" data-pin="anode"/>
          <text x="8" y="-28" font-size="8" fill="#000">+</text>
          <line x1="0" y1="15" x2="0" y2="30" stroke="#808080" stroke-width="2"/>
          <circle cx="0" cy="30" r="3" fill="#FFD700" class="pin-connector" data-pin="cathode"/>
          <text x="8" y="32" font-size="8" fill="#000">-</text>
          <text x="0" y="-40" text-anchor="middle" font-size="10" fill="#000" font-weight="bold">
            ${props?.color?.toUpperCase() || 'RED'} LED
          </text>
          <text x="0" y="45" text-anchor="middle" font-size="8" fill="#666">LED${props.id.replace(/\D/g, '')}</text>
        </g>
      `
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
        'positive': { x: 12.5, y: 0 },
        'negative': { x: 47.5, y: 0 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="10" height="8" fill="#303030"/><rect x="16" y="10" width="2" height="4" fill="#303030"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" data-type="battery_9v">
          <rect x="0" y="10" width="60" height="100" 
                fill="#303030" stroke="#000000" stroke-width="2" rx="4"/>
          
          <rect x="5" y="15" width="50" height="30" fill="#FFB300"/>
          <text x="30" y="35" text-anchor="middle" font-size="20" fill="#000" font-weight="bold">9V</text>
          
          <rect x="5" y="0" width="15" height="10" fill="#FF0000"/>
          <circle cx="12.5" cy="0" r="3" fill="#FFD700" class="pin-connector" data-pin="positive"/>
          <text x="12" y="-5" text-anchor="middle" font-size="12" fill="#FF0000" font-weight="bold">+</text>
          
          <rect x="40" y="0" width="15" height="10" fill="#000000"/>
          <circle cx="47.5" cy="0" r="3" fill="#FFD700" class="pin-connector" data-pin="negative"/>
          <text x="48" y="-5" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">−</text>
          
          <text x="30" y="120" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">9V Battery</text>
        </g>
      `
    },
  },
  passive: {
    resistor: {
      name: 'Resistor',
      width: 70,
      height: 50,
      pins: {
        main: ['pin1', 'pin2']
      },
      pinPositions: {
        'pin1': { x: -35, y: 0 },
        'pin2': { x: 35, y: 0 }
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="10" width="12" height="4" fill="#D2B48C" stroke="#8B4513"/></svg>`,
      svg: (props: any) => `
        <g id="${props.id}" transform="translate(${props.x}, ${props.y})" data-type="resistor">
          <rect x="-25" y="-10" width="50" height="20" 
                fill="#D4A76A" stroke="#8B6F2F" stroke-width="2" rx="2"/>
          <rect x="-18" y="-10" width="5" height="20" fill="#FF0000"/>
          <rect x="-10" y="-10" width="5" height="20" fill="#FF0000"/>
          <rect x="-2" y="-10" width="5" height="20" fill="#8B4513"/>
          <rect x="10" y="-10" width="5" height="20" fill="#FFD700"/>
          
          <line x1="-25" y1="0" x2="-35" y2="0" stroke="#808080" stroke-width="2"/>
          <circle cx="-35" cy="0" r="3" fill="#FFD700" class="pin-connector" data-pin="pin1"/>
          
          <line x1="25" y1="0" x2="35" y2="0" stroke="#808080" stroke-width="2"/>
          <circle cx="35" cy="0" r="3" fill="#FFD700" class="pin-connector" data-pin="pin2"/>
          
          <text x="0" y="-15" text-anchor="middle" font-size="10" fill="#000" font-weight="bold">
            ${props?.value || '220Ω'}
          </text>
          
          <text x="0" y="25" text-anchor="middle" font-size="8" fill="#666">R${props.id.replace(/\D/g, '')}</text>
        </g>
      `
    },
  },
};
