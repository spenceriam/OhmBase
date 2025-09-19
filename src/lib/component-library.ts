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
        'D0': { x: 170, y: 118 }, 'D1': { x: 170, y: 100 }, 'D2': { x: 170, y: 82 }, 'D3': { x: 170, y: 64 }, 'D4': { x: 170, y: 46 }, 'D5': { x: 170, y: 28 }, 'D6': { x: 170, y: 10 },
        'D7': { x: 170, y: -8 }, 'D8': { x: 170, y: -26 }, 'D9': { x: 170, y: -44 }, 'D10': { x: 170, y: -62 }, 'D11': { x: 170, y: -80 }, 'D12': { x: 170, y: -98 }, 'D13': { x: 170, y: -116 },
        'A0': { x: 10, y: 44 }, 'A1': { x: 10, y: 62 }, 'A2': { x: 10, y: 80 }, 'A3': { x: 10, y: 98 }, 'A4': { x: 10, y: 116 }, 'A5': { x: 10, y: 134 },
        '5V': { x: 10, y: -16 }, '3.3V': { x: 10, y: 2 }, 'GND': { x: 10, y: 20 }, 'VIN': { x: 10, y: -34 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#495057">
        <rect x="4" y="6" width="16" height="12" rx="2" fill="#E9ECEF" stroke="#495057"/>
        <rect x="6" y="8" width="12" height="4" fill="#495057"/>
        <circle cx="8" cy="15" r="1" fill="#495057"/>
        <circle cx="12" cy="15" r="1" fill="#495057"/>
        <circle cx="16" cy="15" r="1" fill="#495057"/>
      </svg>`,
       svg: (props) => `<g id="${props.id}" transform="translate(${props.x || 0}, ${props.y || 0})" class="component">
        <rect x="-90" y="-130" width="180" height="260" 
              fill="#F8F9FA" stroke="#DEE2E6" stroke-width="2" rx="8"/>
        
        <rect x="-90" y="-130" width="40" height="50" 
              fill="#ADB5BD" stroke="#6C757D"/>
        
        <rect x="-90" y="-70" width="30" height="30" 
              fill="#212529" rx="4"/>
        
        <text x="0" y="-100" text-anchor="middle" 
              font-family="sans-serif" font-size="16" fill="#212529">Arduino</text>
        <text x="0" y="-80" text-anchor="middle" 
              font-family="sans-serif" font-size="20" font-weight="bold" fill="#212529">UNO</text>
        
        ${[...Array(14)].map((_, i) => `
          <rect x="70" y="${-120 + i * 18}" width="20" height="8" fill="#E9ECEF"/>
          <text x="65" y="${-115 + i * 18}" text-anchor="end" font-size="8" fill="#6C757D">D${i}</text>
          <circle cx="80" cy="${-116 + i * 18}" r="3" fill="white" stroke="#ADB5BD" class="pin" data-pin="D${i}"/>
        `).join('')}
        
        ${[...Array(6)].map((_, i) => `
          <rect x="-90" y="${40 + i * 18}" width="20" height="8" fill="#E9ECEF"/>
          <text x="-65" y="${45 + i * 18}" text-anchor="start" font-size="8" fill="#6C757D">A${i}</text>
          <circle cx="-80" cy="${44 + i * 18}" r="3" fill="white" stroke="#ADB5BD" class="pin" data-pin="A${i}"/>
        `).join('')}

        <text x="-65" y="-31" text-anchor="start" font-size="8" fill="#6C757D">VIN</text>
        <circle cx="-80" cy="-34" r="3" fill="white" stroke="#ADB5BD" class="pin" data-pin="VIN"/>

        <text x="-65" y="-13" text-anchor="start" font-size="8" fill="#6C757D">5V</text>
        <circle cx="-80" cy="-16" r="3" fill="white" stroke="#ADB5BD" class="pin" data-pin="5V"/>
        
        <text x="-65" y="5" text-anchor="start" font-size="8" fill="#6C757D">3.3V</text>
        <circle cx="-80" cy="2" r="3" fill="white" stroke="#ADB5BD" class="pin" data-pin="3.3V"/>
        
        <text x="-65" y="23" text-anchor="start" font-size="8" fill="#6C757D">GND</text>
        <circle cx="-80" cy="20" r="3" fill="white" stroke="#ADB5BD" class="pin" data-pin="GND"/>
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
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24">
        <rect x="8" y="8" width="8" height="8" rx="2" fill="#6C757D" stroke="#495057"/>
        <circle cx="12" cy="12" r="3" fill="#E9ECEF"/>
      </svg>`,
      svg: (props) => `<g id="${props.id}" transform="translate(${props.x || 0}, ${props.y || 0})" class="component">
        <rect x="-20" y="-20" width="40" height="40" 
              fill="#F8F9FA" stroke="#DEE2E6" stroke-width="2" rx="4"/>
        
        <circle cx="0" cy="0" r="12" fill="#ADB5BD" stroke="#6C757D" stroke-width="1"/>
        <circle cx="0" cy="0" r="8" fill="#E9ECEF"/>
        
        <line x1="-20" y1="-10" x2="-30" y2="-10" stroke="#495057" stroke-width="2"/>
        <circle cx="-30" cy="-10" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="1"/>
        
        <line x1="-20" y1="10" x2="-30" y2="10" stroke="#495057" stroke-width="2"/>
        <circle cx="-30" cy="10" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="2"/>
        
        <line x1="20" y1="-10" x2="30" y2="-10" stroke="#495057" stroke-width="2"/>
        <circle cx="30" cy="-10" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="3"/>
        
        <line x1="20" y1="10" x2="30" y2="10" stroke="#495057" stroke-width="2"/>
        <circle cx="30" cy="10" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="4"/>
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
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="8" fill="none" stroke="#495057" stroke-width="2"/>
        <circle cx="12" cy="12" r="4" fill="#6C757D"/>
        <line x1="12" y1="8" x2="12" y2="4" stroke="#495057" stroke-width="2"/>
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
      height: 50,
      pins: {
        main: ['anode', 'cathode']
      },
      pinPositions: {
        'anode': {x: 0, y: 25},
        'cathode': {x: 0, y: -25}
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="6" fill="#FFE5E5" stroke="#DC3545" stroke-width="2"/>
        <circle cx="12" cy="12" r="3" fill="#DC3545"/>
      </svg>`,
      svg: (props) => `<g id="${props.id}" transform="translate(${props.x || 0}, ${props.y || 0})" class="component">
        <ellipse cx="0" cy="0" rx="15" ry="18" 
                 fill="${props.color || '#FFFFFF'}" stroke="${props.color ? (props.color === '#FFFFFF' ? '#ADB5BD' : props.color) : '#ADB5BD'}" stroke-width="2"/>
        <ellipse cx="0" cy="0" rx="10" ry="12" 
                 fill="${props.color || '#FFFFFF'}" fill-opacity="0.5"/>
        
        <line x1="0" y1="18" x2="0" y2="25" stroke="#495057" stroke-width="2"/>
        <circle cx="0" cy="25" r="2" fill="#DEE2E6" stroke="#ADB5BD" class="pin" data-pin="anode"/>
        
        <line x1="0" y1="-18" x2="0" y2="-25" stroke="#495057" stroke-width="2"/>
        <circle cx="0" cy="-25" r="2" fill="#DEE2E6" stroke="#ADB5BD" class="pin" data-pin="cathode"/>
        
        <line x1="-15" y1="10" x2="-15" y2="-10" stroke="${props.color || '#ADB5BD'}" stroke-width="1"/>
      </g>`,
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
        'positive': {x: -12, y: -55},
        'negative': {x: 12, y: -55}
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24">
        <rect x="8" y="6" width="8" height="12" rx="1" fill="#F8F9FA" stroke="#495057"/>
        <rect x="10" y="4" width="2" height="2" fill="#DC3545"/>
        <rect x="12" y="4" width="2" height="2" fill="#212529"/>
      </svg>`,
      svg: (props) => `<g id="${props.id}" transform="translate(${props.x || 0}, ${props.y || 0})" class="component">
        <rect x="-30" y="-50" width="60" height="100" 
              fill="#495057" stroke="#212529" stroke-width="2" rx="4"/>
        
        <rect x="-20" y="-60" width="15" height="10" fill="#DC3545" rx="2"/>
        <circle cx="-12.5" cy="-55" r="2" fill="#F8F9FA" class="pin" data-pin="positive"/>
        
        <rect x="5" y="-60" width="15" height="10" fill="#212529" rx="2"/>
        <circle cx="12.5" cy="-55" r="2" fill="#F8F9FA" class="pin" data-pin="negative"/>
        
        <text x="0" y="0" text-anchor="middle" font-size="16" fill="white">9V</text>
        <text x="0" y="20" text-anchor="middle" font-size="10" fill="white">BATTERY</text>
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
        '1': {x: -30, y: 0},
        '2': {x: 30, y: 0}
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24">
        <line x1="4" y1="12" x2="8" y2="12" stroke="#495057" stroke-width="2"/>
        <rect x="8" y="10" width="8" height="4" fill="#E9ECEF" stroke="#495057"/>
        <line x1="16" y1="12" x2="20" y2="12" stroke="#495057" stroke-width="2"/>
      </svg>`,
      svg: (props) => `<g id="${props.id}" transform="translate(${props.x || 0}, ${props.y || 0})" class="component">
        <rect x="-20" y="-6" width="40" height="12" 
              fill="#E9ECEF" stroke="#ADB5BD" stroke-width="1" rx="2"/>
        
        <rect x="-15" y="-6" width="3" height="12" fill="#DC3545"/>
        <rect x="-10" y="-6" width="3" height="12" fill="#DC3545"/>
        <rect x="-5" y="-6" width="3" height="12" fill="#6C757D"/>
        <rect x="12" y="-6" width="3" height="12" fill="#FD7E14"/>
        
        <line x1="-20" y1="0" x2="-30" y2="0" stroke="#495057" stroke-width="2"/>
        <line x1="20" y1="0" x2="30" y2="0" stroke="#495057" stroke-width="2"/>
        
        <circle cx="-30" cy="0" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="1"/>
        <circle cx="30" cy="0" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="2"/>
        
        <text x="0" y="-10" text-anchor="middle" font-size="9" fill="#6C757D">
          ${props.value || '220Ω'}
        </text>
      </g>`
    },
  },
};
