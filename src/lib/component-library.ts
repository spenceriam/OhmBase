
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
        'GND': { x: 100, y: -123},
        'A0': { x: -100, y: 64 }, 'A1': { x: -100, y: 82 }, 'A2': { x: -100, y: 100 }, 'A3': { x: -100, y: 118 }, 'A4': { x: -100, y: 136 }, 'A5': { x: -100, y: 154},
        'VIN': { x: -100, y: -16 }, 'GND': { x: -100, y: 4 }, 'GND_2': { x: -100, y: 24}, '5V': { x: -100, y: 44 }, '3.3V': { x: -100, y: -36 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#4B8BBE" stroke="#2C5F7C"/><rect x="6" y="8" width="12" height="3" fill="#2C5F7C"/></svg>`,
      svg: (props: any = {}) => {
        const { x = 0, y = 0, id = 'arduino_uno' } = props;
        
        let digitalPins = '';
        const digitalPinYPositions = [120, 102, 84, 66, 48, 30, 12, -6, -24, -42, -60, -78, -96, -114];
        for (let i = 0; i < 14; i++) {
          const pinY = digitalPinYPositions[i];
          const pinNum = 13 - i;
          digitalPins += 
            '<rect x="85" y="' + pinY + '" width="15" height="8" fill="#1A1A1A"/>' +
            '<circle cx="92" cy="' + (pinY + 4) + '" r="2" fill="#FFD700" data-pin="D' + pinNum + '"/>' +
            '<text x="80" y="' + (pinY + 7) + '" text-anchor="end" font-size="8" fill="white">D' + pinNum + '</text>';
        }

        let analogPins = '';
        const analogPinYPositions = [64, 82, 100, 118, 136, 154];
        for (let i = 0; i < 6; i++) {
          const pinY = analogPinYPositions[i];
           analogPins += 
            '<rect x="-100" y="' + pinY + '" width="15" height="8" fill="#1A1A1A"/>' +
            '<circle cx="-92" cy="' + (pinY + 4) + '" r="2" fill="#FFD700" data-pin="A' + i + '"/>' +
            '<text x="-85" y="' + (pinY + 7) + '" text-anchor="start" font-size="8" fill="white">A' + i + '</text>';
        }

        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
          // Main board
          '<rect x="-100" y="-140" width="200" height="280" fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>' +
          
          // USB port
          '<rect x="-100" y="-120" width="35" height="50" fill="#C0C0C0" stroke="#808080"/>' +
          '<text x="-82" y="-95" font-size="8" fill="#505050">USB</text>' +
          
          // Power jack
          '<circle cx="-70" cy="-50" r="10" fill="#000000"/>' +
          
          // Title
          '<text x="0" y="-90" text-anchor="middle" font-size="18" fill="white" font-weight="bold">ARDUINO</text>' +
          '<text x="0" y="-70" text-anchor="middle" font-size="14" fill="white">UNO</text>' +
          
          // Digital pins
          digitalPins +
           '<rect x="85" y="-132" width="15" height="8" fill="#1A1A1A"/>' +
           '<circle cx="92" cy="-128" r="2" fill="#FFD700" data-pin="GND"/>' +
           '<text x="80" y="-125" text-anchor="end" font-size="8" fill="white">GND</text>' +

          // Analog Pins
          analogPins +
          
          // Power pins on left side
          '<rect x="-100" y="-20" width="15" height="8" fill="#1A1A1A"/>' +
          '<circle cx="-92" cy="-16" r="2" fill="#FFD700" data-pin="VIN"/>' +
          '<text x="-85" y="-13" text-anchor="start" font-size="8" fill="white">VIN</text>' +
          
          '<rect x="-100" y="0" width="15" height="8" fill="#1A1A1A"/>' +
          '<circle cx="-92" cy="4" r="2" fill="#FFD700" data-pin="GND"/>' +
          '<text x="-85" y="7" text-anchor="start" font-size="8" fill="white">GND</text>' +

          '<rect x="-100" y="20" width="15" height="8" fill="#1A1A1A"/>' +
          '<circle cx="-92" cy="24" r="2" fill="#FFD700" data-pin="GND"/>' +
          '<text x="-85" y="27" text-anchor="start" font-size="8" fill="white">GND_2</text>' +
          
          '<rect x="-100" y="40" width="15" height="8" fill="#1A1A1A"/>' +
          '<circle cx="-92" cy="44" r="2" fill="#FFD700" data-pin="5V"/>' +
          '<text x="-85" y="47" text-anchor="start" font-size="8" fill="white">5V</text>' +
          
          '<rect x="-100" y="-40" width="15" height="8" fill="#1A1A1A"/>' +
          '<circle cx="-92" cy="-36" r="2" fill="#FFD700" data-pin="3.3V"/>' +
          '<text x="-85" y="-33" text-anchor="start" font-size="8" fill="white">3.3V</text>' +
        '</g>';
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
        <g id="${props.id}" data-type="button" transform="translate(-25, -25)">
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
      svg: (props: any = {}) => `<g id="${props.id}" transform="translate(-25, -25)">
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
        'anode': { x: 0, y: -12 },
        'cathode': { x: 0, y: 12 }
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FD7E14', '#FFFFFF'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any = {}) => {
        const color = props.color || '#DC3545';
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'led';
        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
            '<circle cx="0" cy="0" r="12" fill="' + color + '" opacity="0.8"/>' +
            '<circle cx="0" cy="-12" r="3" fill="#FFD700" data-pin="anode"/>' +
            '<circle cx="0" cy="12" r="3" fill="#FFD700" data-pin="cathode"/>' +
            '<text x="20" y="0" font-size="10">LED</text>' +
        '</g>';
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
        'positive': { x: -7, y: -50 },
        'negative': { x: 8, y: -50 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="10" height="8" fill="#4A5568"/><rect x="16" y="10" width="2" height="4" fill="#2D3748"/></svg>`,
      svg: (props: any = {}) => {
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'battery_9v';
        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
          // Battery body
          '<rect x="-25" y="-40" width="50" height="80" fill="#4A4A4A" stroke="#2A2A2A" stroke-width="2" rx="4"/>' +
          
          // Top terminals holder
          '<rect x="-20" y="-45" width="40" height="10" fill="#2A2A2A"/>' +
          
          // Positive terminal (smaller snap)
          '<rect x="-10" y="-48" width="6" height="6" fill="#B87333" stroke="#000"/>' +
          '<circle cx="-7" cy="-50" r="2" fill="#FFD700" data-pin="positive"/>' +
          '<text x="-7" y="-55" text-anchor="middle" font-size="10" fill="#FF0000" font-weight="bold">+</text>' +
          
          // Negative terminal (larger snap)
          '<rect x="4" y="-48" width="8" height="6" fill="#808080" stroke="#000"/>' +
          '<circle cx="8" cy="-50" r="2" fill="#FFD700" data-pin="negative"/>' +
          '<text x="8" y="-55" text-anchor="middle" font-size="10" fill="#000" font-weight="bold">−</text>' +
          
          // Battery label
          '<rect x="-15" y="-10" width="30" height="20" fill="#000" rx="2"/>' +
          '<text x="0" y="3" text-anchor="middle" font-size="16" fill="#FFD700" font-weight="bold">9V</text>' +
          
          // Brand text (optional)
          '<text x="0" y="25" text-anchor="middle" font-size="8" fill="#CCC">BATTERY</text>' +
          
        '</g>';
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
        'pin1': { x: -35, y: 0 },
        'pin2': { x: 35, y: 0 }
      },
      values: ['220Ω', '1kΩ', '10kΩ'],
      defaultValue: '220Ω',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M 4,12 L 6,12 L 7,16 L 9,8 L 11,16 L 13,8 L 15,16 L 17,12 L 20,12" fill="none" stroke="#8B4513" stroke-width="2"/></svg>`,
      svg: (props: any = {}) => {
        const ohms = props.value || '220Ω';
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'resistor';
        
        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
          // Wire leads
          '<line x1="-35" y1="0" x2="-20" y2="0" stroke="#666" stroke-width="2"/>' +
          '<line x1="20" y1="0" x2="35" y2="0" stroke="#666" stroke-width="2"/>' +
          
          // Resistor body (rectangle style)
          '<rect x="-20" y="-8" width="40" height="16" fill="#D4A76A" stroke="#8B4513" stroke-width="1.5" rx="2"/>' +
          
          // Color bands for 220Ω (Red-Red-Brown-Gold)
          '<rect x="-15" y="-8" width="4" height="16" fill="#FF0000"/>' +  // Red
          '<rect x="-9" y="-8" width="4" height="16" fill="#FF0000"/>' +   // Red  
          '<rect x="-3" y="-8" width="4" height="16" fill="#964B00"/>' +   // Brown
          '<rect x="11" y="-8" width="4" height="16" fill="#FFD700"/>' +   // Gold (tolerance)
          
          // Connection points
          '<circle cx="-35" cy="0" r="2" fill="#FFD700" data-pin="pin1"/>' +
          '<circle cx="35" cy="0" r="2" fill="#FFD700" data-pin="pin2"/>' +
          
          // Value label
          '<text x="0" y="-12" text-anchor="middle" font-size="10" fill="#000" font-weight="bold">' + ohms + '</text>' +
          
          // Component label
          '<text x="0" y="20" text-anchor="middle" font-size="8" fill="#666">' + id + '</text>' +
          
        '</g>';
      }
    },
  },
};

    

    