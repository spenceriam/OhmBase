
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
      width: 300,
      height: 350,
      pins: {
        digital: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
        analog: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
        power: ['5V', '3.3V', 'GND', 'VIN'],
      },
      pinPositions: {
        // Right side digital pins, spaced evenly top-to-bottom
        'GND': { x: 100, y: -130 },
        'D13': { x: 100, y: -110 }, 'D12': { x: 100, y: -90 }, 'D11': { x: 100, y: -70 }, 'D10': { x: 100, y: -50 },
        'D9': { x: 100, y: -30 }, 'D8': { x: 100, y: -10 }, 'D7': { x: 100, y: 10 }, 'D6': { x: 100, y: 30 },
        'D5': { x: 100, y: 50 }, 'D4': { x: 100, y: 70 }, 'D3': { x: 100, y: 90 }, 'D2': { x: 100, y: 110 },
        'D1': { x: 100, y: 130 }, 'D0': { x: 100, y: 150 },
        // Left side analog and power pins
        '3.3V': { x: -100, y: -40 }, 'VIN': { x: -100, y: -20 }, 'GND_1': { x: -100, y: 0 }, 'GND_2': { x: -100, y: 20 }, '5V': { x: -100, y: 40 },
        'A0': { x: -100, y: 60 }, 'A1': { x: -100, y: 80 }, 'A2': { x: -100, y: 100 }, 'A3': { x: -100, y: 120 }, 'A4': { x: -100, y: 140 }, 'A5': { x: -100, y: 160 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="2" fill="#4B8BBE" stroke="#2C5F7C"/><rect x="6" y="8" width="12" height="3" fill="#2C5F7C"/></svg>`,
      svg: (props: any = {}) => {
        const { x = 0, y = 0, id = 'arduino_uno' } = props;
        
        let digitalPins = '';
        const digitalPinYPositions: {[key: string]: number} = {
          'D0': 129, 'D1': 111, 'D2': 93, 'D3': 75, 'D4': 57, 'D5': 39, 'D6': 21, 'D7': 3,
          'D8': -15, 'D9': -33, 'D10': -51, 'D11': -69, 'D12': -87, 'D13': -105, 'GND': -123
        };

        for (let i = 0; i <= 13; i++) {
          const pinName = 'D' + i;
          const pinY = digitalPinYPositions[pinName];
          digitalPins += 
            '<rect x="85" y="' + (pinY - 4) + '" width="15" height="8" fill="#1A1A1A"/>' +
            '<circle cx="92.5" cy="' + pinY + '" r="1.5" fill="#FFD700" data-pin="' + pinName + '"/>' +
            '<text x="80" y="' + (pinY + 3) + '" text-anchor="end" font-size="8" fill="white">' + pinName + '</text>';
        }
        digitalPins +=
            '<rect x="85" y="' + (digitalPinYPositions['GND'] - 4) + '" width="15" height="8" fill="#1A1A1A"/>' +
            '<circle cx="92.5" cy="' + digitalPinYPositions['GND'] + '" r="1.5" fill="#FFD700" data-pin="GND"/>' +
            '<text x="80" y="' + (digitalPinYPositions['GND'] + 3) + '" text-anchor="end" font-size="8" fill="white">GND</text>';


        let analogPins = '';
        const analogPinYPositions: {[key: string]: number} = {'A0': 64, 'A1': 82, 'A2': 100, 'A3': 118, 'A4': 136, 'A5': 154};
        for (let i = 0; i < 6; i++) {
          const pinName = 'A' + i;
          const pinY = analogPinYPositions[pinName];
           analogPins += 
            '<rect x="-100" y="' + (pinY - 4) + '" width="15" height="8" fill="#1A1A1A"/>' +
            '<circle cx="-92.5" cy="' + pinY + '" r="1.5" fill="#FFD700" data-pin="' + pinName + '"/>' +
            '<text x="-85" y="' + (pinY + 3) + '" text-anchor="start" font-size="8" fill="white">' + pinName + '</text>';
        }

        let powerPins = '';
        const powerPinYPositions: {[key: string]: number} = {'3.3V': -40, 'VIN': -20, 'GND_1': 0, 'GND_2': 20, '5V': 40};
        Object.keys(powerPinYPositions).forEach(pinName => {
            const pinY = powerPinYPositions[pinName];
            powerPins +=
                '<rect x="-100" y="' + (pinY - 4) + '" width="15" height="8" fill="#1A1A1A"/>' +
                '<circle cx="-92.5" cy="' + pinY + '" r="1.5" fill="#FFD700" data-pin="' + pinName + '"/>' +
                '<text x="-85" y="' + (pinY + 3) + '" text-anchor="start" font-size="8" fill="white">' + pinName.replace('_1','').replace('_2','') + '</text>';
        });


        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
          // Main board
          '<rect x="-100" y="-140" width="200" height="300" fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>' +
          
          // USB port
          '<rect x="-100" y="-120" width="35" height="50" fill="#C0C0C0" stroke="#808080"/>' +
          '<text x="-82" y="-95" font-size="8" fill="#505050">USB</text>' +
          
          // Power jack
          '<circle cx="-70" cy="-50" r="10" fill="#000000"/>' +
          
          // Title
          '<text x="0" y="-90" text-anchor="middle" font-size="18" fill="white" font-weight="bold">ARDUINO</text>' +
          '<text x="0" y="-70" text-anchor="middle" font-size="14" fill="white">UNO</text>' +
          
          // Pins
          digitalPins +
          analogPins +
          powerPins +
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
        <g id="${props.id}" transform="translate(${props.x - 25}, ${props.y - 25})" data-type="button">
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
      svg: (props: any = {}) => `<g id="${props.id}" transform="translate(${props.x - 25}, ${props.y - 25})">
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
        'anode': { x: -5, y: 35 },
        'cathode': { x: 5, y: 32 }
      },
      colors: ['#DC3545', '#28A745', '#0066CC', '#FFC107', '#FFFFFF', '#FD7E14', '#6F42C1', '#17A2B8'],
      defaultColor: '#DC3545',
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#FF0000" opacity="0.8"/><circle cx="12" cy="12" r="4" fill="#FF0000"/></svg>`,
      svg: (props: any = {}) => {
        const color = props.color || '#DC3545';
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'led';

        // Create a more realistic LED design with longer leads and taller bulb
        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
            // LED base/housing (cylindrical shape) - made taller
            '<rect x="-8" y="-8" width="16" height="26" fill="#2A2A2A" stroke="#1A1A1A" stroke-width="1" rx="8"/>' +

            // LED lens/reflector (dome shape) - made taller and more prominent
            '<ellipse cx="0" cy="-2" rx="12" ry="10" fill="' + color + '" opacity="0.9"/>' +
            '<ellipse cx="0" cy="-4" rx="10" ry="8" fill="' + color + '" opacity="0.7"/>' +
            '<ellipse cx="0" cy="-5" rx="8" ry="6" fill="' + color + '" opacity="0.5"/>' +

            // LED highlight (specular reflection)
            '<ellipse cx="-4" cy="-8" rx="5" ry="4" fill="rgba(255,255,255,0.3)" opacity="0.6"/>' +

            // LED legs/pins extending from bottom - much longer leads (builds on existing improvements)
            // Anode (positive) lead - even longer for better connection visibility (20 units long)
            '<line x1="-5" y1="18" x2="-5" y2="35" stroke="#666" stroke-width="2"/>' +
            // Cathode (negative) lead - longer than current for better visibility (17 units long)  
            '<line x1="5" y1="18" x2="5" y2="32" stroke="#666" stroke-width="2"/>' +

            // Pin connection points
            '<circle cx="-5" cy="35" r="2" fill="#FFD700" data-pin="anode"/>' +
            '<circle cx="5" cy="32" r="2" fill="#FFD700" data-pin="cathode"/>' +

            // Component label - moved down to accommodate longer leads
            '<text x="0" y="45" text-anchor="middle" font-size="8" fill="#666">LED</text>' +
        '</g>';
      }
    },
  },
  power: {
    battery_9v: {
      name: '9V Battery',
      width: 80,
      height: 140,
      pins: {
        main: ['positive', 'negative']
      },
      pinPositions: {
        'positive': { x: -15, y: -65 },
        'negative': { x: 15, y: -65 }
      },
      paletteSvg: `<svg width="24" height="24" viewBox="0 0 24 24"><rect x="6" y="8" width="12" height="10" fill="#4A5568" rx="2"/><line x1="9" y1="8" x2="9" y2="6" stroke="#808080" stroke-width="1.5" stroke-linecap="round"/><line x1="15" y1="8" x2="15" y2="6" stroke="#808080" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="6" r="1" fill="#FFD700"/><circle cx="15" cy="6" r="1" fill="#FFD700"/><text x="12" y="18" text-anchor="middle" font-size="6" fill="#FFF">9V</text></svg>`,
      svg: (props: any = {}) => {
        const x = props.x || 0;
        const y = props.y || 0;
        const id = props.id || 'battery_9v';
        return '<g transform="translate(' + x + ',' + y + ')" id="' + id + '">' +
          // Battery body
          '<rect x="-30" y="-50" width="60" height="100" fill="#4A4A4A" stroke="#2A2A2A" stroke-width="2" rx="6"/>' +

          // Positive terminal lead (extending upward from top-left)
          '<line x1="-15" y1="-50" x2="-15" y2="-65" stroke="#808080" stroke-width="3" stroke-linecap="round"/>' +
          '<rect x="-18" y="-68" width="6" height="6" fill="#B87333" stroke="#000"/>' +
          '<circle cx="-15" cy="-65" r="1.5" fill="#FFD700" data-pin="positive"/>' +
          '<text x="-15" y="-72" text-anchor="middle" font-size="8" fill="#FF0000" font-weight="bold">+</text>' +

          // Negative terminal lead (extending upward from top-right)
          '<line x1="15" y1="-50" x2="15" y2="-65" stroke="#808080" stroke-width="3" stroke-linecap="round"/>' +
          '<rect x="12" y="-68" width="6" height="6" fill="#808080" stroke="#000"/>' +
          '<circle cx="15" cy="-65" r="1.5" fill="#FFD700" data-pin="negative"/>' +
          '<text x="15" y="-72" text-anchor="middle" font-size="8" fill="#000" font-weight="bold">−</text>' +

          // Battery label
          '<rect x="-20" y="-15" width="40" height="25" fill="#000" rx="2"/>' +
          '<text x="0" y="0" text-anchor="middle" font-size="18" fill="#FFD700" font-weight="bold">9V</text>' +

          // Brand text (optional)
          '<text x="0" y="30" text-anchor="middle" font-size="10" fill="#CCC">BATTERY</text>' +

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
        const id = props.id || 'resistor';
        const x = props.x || 0;
        const y = props.y || 0;
        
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

    