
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
        'D0': { x: 100, y: 129 },'D1': { x: 100, y: 111 },'D2': { x: 100, y: 93 },'D3': { x: 100, y: 75 },'D4': { x: 100, y: 57 },'D5': { x: 100, y: 39 },'D6': { x: 100, y: 21 },'D7': { x: 100, y: 3 },
        'D8': { x: 100, y: -15 },'D9': { x: 100, y: -33 },'D10': { x: 100, y: -51 },'D11': { x: 100, y: -69 },'D12': { x: 100, y: -87 },'D13': { x: 100, y: -105 },
        'A0': { x: -100, y: 64 }, 'A1': { x: -100, y: 82 }, 'A2': { x: -100, y: 100 }, 'A3': { x: -100, y: 118 }, 'A4': { x: -100, y: 136 },
        'VIN': { x: -100, y: -16 }, 'GND': { x: -100, y: 4 }, '5V': { x: -100, y: 44 }, '3.3V': { x: -100, y: 24 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#4B8BBE" stroke="#2C5F7C"/><rect x="6" y="8" width="12" height="3" fill="#2C5F7C"/></svg>`,
      svg: (props: any = {}) => {
        console.log("[ARDUINO] Render called with x:", props.x, "y:", props.y, "id:", props.id);
        console.log("[ARDUINO] Type of x:", typeof props.x, "Type of y:", typeof props.y);

        const posX = typeof props.x === 'object' ? props.x.x : props.x;
        const posY = typeof props.y === 'object' ? props.x.y : props.y;

        console.log("[ARDUINO] Using posX:", posX, "posY:", posY);
        
        const id = props.id || 'arduino_uno';
        
        let digitalPins = '';
        for (let i = 0; i < 14; i++) {
          const pinY = 130 - (i * 18);
          digitalPins += `
            <rect x="85" y="${pinY}" width="15" height="8" fill="#2C2C2C"/>
            <circle cx="92" cy="${pinY + 4}" r="2" fill="#FFD700" class="pin-connector" data-pin="D${i}"/>
            <text x="80" y="${pinY + 7}" text-anchor="end" font-size="8" fill="white">D${i}</text>
          `;
        }
        
        let analogPins = '';
        for (let i = 0; i < 6; i++) {
          const pinY = 50 + (i * 20);
          analogPins += `
            <rect x="-100" y="${pinY}" width="15" height="8" fill="#2C2C2C"/>
            <circle cx="-102" cy="${pinY + 4}" r="2" fill="#FFD700" class="pin-connector" data-pin="A${i}"/>
            <text x="-95" y="${pinY + 7}" text-anchor="start" font-size="8" fill="white">A${i}</text>
          `;
        }
        
        return `
          <g id="${id}" data-type="arduino_uno">
            <rect x="-110" y="-150" width="220" height="300" 
                  fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>
            
            <rect x="-110" y="-130" width="40" height="55" 
                  fill="#C0C0C0" stroke="#808080" stroke-width="2"/>
            <text x="-90" y="-103" font-size="8" fill="#505050">USB</text>
            
            <rect x="-110" y="-60" width="30" height="35" 
                  fill="#000000" stroke="#303030" stroke-width="2" rx="4"/>
            
            <text x="0" y="-110" text-anchor="middle" font-size="22" 
                  font-weight="bold" fill="white">ARDUINO</text>
            <text x="0" y="-85" text-anchor="middle" font-size="18" 
                  fill="white">UNO</text>
            
            ${digitalPins}
            
            ${analogPins}
            
            <rect x="-110" y="-20" width="20" height="10" fill="#2C2C2C"/>
            <circle cx="-100" cy="-15" r="3" fill="#FFD700" class="pin-connector" data-pin="5V"/>
            <text x="-85" y="-12" text-anchor="start" font-size="10" fill="white">5V</text>
            
            <rect x="-110" y="0" width="20" height="10" fill="#2C2C2C"/>
            <circle cx="-100" cy="5" r="3" fill="#FFD700" class="pin-connector" data-pin="3.3V"/>
            <text x="-85" y="8" text-anchor="start" font-size="9" fill="white">3.3V</text>
            
            <rect x="-110" y="20" width="20" height="10" fill="#2C2C2C"/>
            <circle cx="-100" cy="25" r="3" fill="#FFD700" class="pin-connector" data-pin="GND"/>
            <text x="-85" y="28" text-anchor="start" font-size="10" fill="white">GND</text>
            
            <rect x="-110" y="40" width="20" height="10" fill="#2C2C2C"/>
            <circle cx="-100" cy="45" r="3" fill="#FFD700" class="pin-connector" data-pin="VIN"/>
            <text x="-85" y="48" text-anchor="start" font-size="10" fill="white">VIN</text>
            
            <text x="0" y="165" text-anchor="middle" font-size="12" fill="#000" font-weight="bold">Arduino UNO</text>
          </g>
        `;
      }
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
      svg: (props: any = {}) => `
        <g data-type="button" transform="translate(-25, -25)">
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
        'VCC': { x: -15, y: 25 },
        'WIPER': { x: 0, y: 25 },
        'GND': { x: 15, y: 25 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="#606060" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#606060"/></svg>`,
      svg: `<g transform="translate(-25, -25)">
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
        'anode': { x: 0, y: -25 },
        'cathode': { x: 0, y: 25 }
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any = {}) => {
        const color = props.color || 'red';
        const colorMap: Record<string, string> = {
          red: '#FF0000',
          green: '#00FF00',
          blue: '#0000FF',
          yellow: '#FFFF00',
          white: '#FFFFFF'
        };
        const ledColor = colorMap[color.toLowerCase()] || color;
        const id = props.id || 'led';
        
        return `
          <g id="${id}" data-type="led">
            <circle cx="0" cy="0" r="15" fill="${ledColor}" fill-opacity="0.3" 
                    stroke="${ledColor}" stroke-width="2"/>
            <circle cx="0" cy="0" r="8" fill="${ledColor}"/>
            
            <path d="M -8,-8 L 8,-8 L 0,8 Z" fill="none" 
                  stroke="white" stroke-width="1" opacity="0.8"/>
            <line x1="-8" y1="8" x2="8" y2="8" 
                  stroke="white" stroke-width="2" opacity="0.8"/>
            
            <line x1="0" y1="-15" x2="0" y2="-25" stroke="#404040" stroke-width="2"/>
            <circle cx="0" cy="-25" r="2" fill="#FFD700" data-pin="anode" class="pin-connector"/>
            
            <line x1="0" y1="15" x2="0" y2="25" stroke="#404040" stroke-width="2"/>
            <circle cx="0" cy="25" r="2" fill="#FFD700" data-pin="cathode" class="pin-connector"/>
            
            <text x="20" y="5" font-size="12" fill="#333">LED</text>
          </g>
        `;
      }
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
        'positive': { x: -6, y: -47 },
        'negative': { x: 6, y: -47 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="10" height="8" fill="#4A5568"/><rect x="16" y="10" width="2" height="4" fill="#2D3748"/></svg>`,
      svg: (props: any = {}) => {
        const id = props.id || 'battery_9v';
        return `
          <g id="${id}" data-type="battery_9v">
            <rect x="-30" y="-45" width="60" height="90" 
                  fill="#4A5568" stroke="#2D3748" stroke-width="2" rx="5"/>
            
            <rect x="-10" y="-50" width="8" height="5" fill="#FF0000"/>
            <circle cx="-6" cy="-47" r="2" fill="#FFD700" data-pin="positive" class="pin-connector"/>
            <text x="-6" y="-55" text-anchor="middle" font-size="14" 
                  fill="#FF0000" font-weight="bold">+</text>
            
            <rect x="2" y="-50" width="8" height="5" fill="#000000"/>
            <circle cx="6" cy="-47" r="2" fill="#FFD700" data-pin="negative" class="pin-connector"/>
            <text x="6" y="-55" text-anchor="middle" font-size="14" 
                  fill="#000000" font-weight="bold">-</text>
            
            <text x="0" y="5" text-anchor="middle" font-size="14" 
                  fill="white" font-weight="bold">9V</text>
            <text x="0" y="25" text-anchor="middle" font-size="10" 
                  fill="white">Battery</text>
          </g>
        `;
      }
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
        'pin1': { x: -30, y: 0 },
        'pin2': { x: 30, y: 0 }
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M 4,12 L 6,12 L 7,16 L 9,8 L 11,16 L 13,8 L 15,16 L 17,12 L 20,12" fill="none" stroke="#8B4513" stroke-width="2"/></svg>`,
      svg: (props: any = {}) => {
        const value = props.value || '220Ω';
        const id = props.id || 'resistor';
        return `
          <g id="${id}" data-type="resistor">
            <path d="M -30,0 L -25,0 L -22,8 L -18,-8 L -14,8 L -10,-8 L -6,8 L -2,-8 L 2,8 L 6,-8 L 10,8 L 14,-8 L 18,8 L 22,-8 L 25,0 L 30,0"
                  fill="none" stroke="#333333" stroke-width="2"/>
            
            <circle cx="-30" cy="0" r="2" fill="#FFD700" data-pin="pin1" class="pin-connector"/>
            <circle cx="30" cy="0" r="2" fill="#FFD700" data-pin="pin2" class="pin-connector"/>
            
            <text x="0" y="-12" text-anchor="middle" font-size="10" fill="#333">${value}</text>
          </g>
        `;
      }
    },
  },
};

    
