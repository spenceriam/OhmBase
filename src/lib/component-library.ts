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
        // Digital pins (right side, bottom to top)
        'D0': { x: 100, y: 124 },
        'D1': { x: 100, y: 104 },
        'D2': { x: 100, y: 84 },
        'D3': { x: 100, y: 64 },
        'D4': { x: 100, y: 44 },
        'D5': { x: 100, y: 24 },
        'D6': { x: 100, y: 4 },
        'D7': { x: 100, y: -16 },
        'D8': { x: 92, y: -36 },
        'D9': { x: 92, y: -56 },
        'D10': { x: 92, y: -76 },
        'D11': { x: 92, y: -96 },
        'D12': { x: 92, y: -116 },
        'D13': { x: 92, y: -136 },
        
        // Analog pins (left side bottom)
        'A0': { x: -92, y: 44 },
        'A1': { x: -92, y: 64 },
        'A2': { x: -92, y: 84 },
        'A3': { x: -92, y: 104 },
        'A4': { x: -92, y: 124 },
        'A5': { x: -92, y: 144 },
        
        // Power pins (left side top)
        'VIN': { x: -92, y: -26 },
        'GND': { x: -92, y: -6 },
        'GND2': { x: -92, y: 14 },
        '5V': { x: -92, y: 34 },
        '3.3V': { x: -92, y: 54 },
        'RESET': { x: -92, y: 74 },
        'AREF': { x: -92, y: 94 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="#495057">
        <rect x="4" y="6" width="16" height="12" rx="2" fill="#2A7F7E" stroke="#1A4A4A"/>
        <rect x="6" y="8" width="12" height="4" fill="#1A4A4A"/>
        <circle cx="8" cy="15" r="1" fill="#C0C0C0"/>
        <circle cx="12" cy="15" r="1" fill="#C0C0C0"/>
        <circle cx="16" cy="15" r="1" fill="#C0C0C0"/>
      </svg>`,
       svg: (props) => `
    <g id="${props.id}" data-type="arduino_uno">
      <!-- Main Board -->
      <rect x="-100" y="-140" width="200" height="280" 
            fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>
      
      <!-- USB Port (orientation marker) -->
      <rect x="-95" y="-120" width="35" height="50" 
            fill="#C0C0C0" stroke="#808080" stroke-width="1"/>
      <text x="-77.5" y="-95" font-size="6" fill="#505050">USB</text>
      
      <!-- Power Barrel Jack (orientation marker) -->
      <rect x="-95" y="-50" width="25" height="30" 
            fill="#000000" stroke="#303030" stroke-width="1" rx="3"/>
      
      <!-- Arduino Logo/Text -->
      <text x="0" y="-100" text-anchor="middle" font-size="20" 
            font-weight="bold" fill="white">ARDUINO</text>
      <text x="0" y="-80" text-anchor="middle" font-size="16" 
            fill="white">UNO</text>
      
      <!-- RIGHT SIDE PINS: Digital D0-D13 (bottom to top) -->
      ${[0,1,2,3,4,5,6,7].map(i => `
        <rect x="85" y="${120 - (i * 20)}" width="15" height="8" 
              fill="#1A1A1A" stroke="#000000"/>
        <circle cx="92" cy="${124 - (i * 20)}" r="3" fill="#C0C0C0" 
                class="pin" data-pin="D${i}"/>
        <text x="80" y="${127 - (i * 20)}" text-anchor="end" 
              font-size="8" fill="white">D${i}</text>
      `).join('')}
       ${[8,9,10,11,12,13].map(i => `
        <rect x="70" y="${120 - (i * 20)}" width="15" height="8" 
              fill="#1A1A1A" stroke="#000000"/>
        <circle cx="77" cy="${124 - (i * 20)}" r="3" fill="#C0C0C0" 
                class="pin" data-pin="D${i}"/>
        <text x="65" y="${127 - (i * 20)}" text-anchor="end" 
              font-size="8" fill="white">D${i}</text>
      `).join('')}
      
      <!-- LEFT SIDE BOTTOM: Analog Pins A0-A5 -->
      ${[0,1,2,3,4,5].map(i => `
        <rect x="-100" y="${30 + (i * 20)}" width="15" height="8" 
              fill="#1A1A1A" stroke="#000000"/>
        <circle cx="-92" cy="${34 + (i * 20)}" r="3" fill="#C0C0C0" 
                class="pin" data-pin="A${i}"/>
        <text x="-85" y="${37 + (i * 20)}" text-anchor="start" 
              font-size="8" fill="white">A${i}</text>
      `).join('')}
      
      <!-- LEFT SIDE TOP: Power Pins -->
      <rect x="-100" y="-30" width="15" height="8" fill="#1A1A1A"/>
      <circle cx="-92" cy="-26" r="3" fill="#C0C0C0" class="pin" data-pin="VIN"/>
      <text x="-85" y="-23" text-anchor="start" font-size="8" fill="white">VIN</text>
      
      <rect x="-100" y="-10" width="15" height="8" fill="#1A1A1A"/>
      <circle cx="-92" cy="-6" r="3" fill="#C0C0C0" class="pin" data-pin="GND"/>
      <text x="-85" y="-3" text-anchor="start" font-size="8" fill="white">GND</text>
      
      <rect x="-100" y="10" width="15" height="8" fill="#1A1A1A"/>
      <circle cx="-92" cy="14" r="3" fill="#C0C0C0" class="pin" data-pin="GND2"/>
      <text x="-85" y="17" text-anchor="start" font-size="8" fill="white">GND</text>

    </g>
  `,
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
        <circle cx="30" y="10" r="2" fill="white" stroke="#ADB5BD" class="pin" data-pin="4"/>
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
