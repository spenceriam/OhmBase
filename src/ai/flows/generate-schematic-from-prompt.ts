'use server';
/**
 * @fileOverview An AI agent that generates an Arduino schematic diagram from a natural language description.
 *
 * - generateSchematic - A function that handles the schematic generation process.
 * - GenerateSchematicInput - The input type for the generateSchematic function.
 * - GenerateSchematicOutput - The return type for the generateSchematic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSchematicInputSchema = z.object({
  description: z.string().describe('A description of the Arduino project.'),
});
export type GenerateSchematicInput = z.infer<typeof GenerateSchematicInputSchema>;

const ComponentSchema = z.object({
  id: z.string().describe('A unique identifier for this component instance.'),
  type: z.string().describe('The type of component from the available library (e.g., "boards/arduino_uno", "output/led").'),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  rotation: z.number().describe('Rotation in degrees: 0, 90, 180, or 270.'),
  properties: z.object({
    value: z.string().optional().describe('The value of the component, like resistance.'),
    color: z.string().optional().describe('The hex color code for the component, like for an LED.'),
    label: z.string().optional().describe('A user-defined label for the component.'),
    model: z.string().optional().describe('for specific parts'),
  }).optional(),
});

const ConnectionSchema = z.object({
    id: z.string().describe('A unique identifier for this wire connection.'),
    from: z.object({
      componentId: z.string().describe('The "id" of the component to connect from.'),
      pin: z.string().describe('The name of the pin to connect from.'),
    }),
    to: z.object({
      componentId: z.string().describe('The "id" of the component to connect to.'),
      pin: z.string().describe('The name of the pin to connect to.'),
    }),
    color: z.string().describe('The hex color code for the wire.'),
});

const GenerateSchematicOutputSchema = z.object({
  components: z.array(ComponentSchema),
  connections: z.array(ConnectionSchema),
});
export type GenerateSchematicOutput = z.infer<typeof GenerateSchematicOutputSchema>;

export async function generateSchematic(input: GenerateSchematicInput): Promise<GenerateSchematicOutput> {
  return generateSchematicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSchematicPrompt',
  input: {schema: GenerateSchematicInputSchema},
  output: {schema: GenerateSchematicOutputSchema},
  prompt: `You are an Arduino schematic generator that creates VISUAL circuit diagrams.
You must output JSON that describes component positions and wire connections.

CRITICAL RULES:
1. Component Placement:
   - Arduino board ALWAYS at center (x:400, y:300)
   - Power sources on the LEFT (x:100-200)
   - Input components on TOP (y:100-200)
   - Output components on RIGHT (x:600-700)
   - Passive components BETWEEN active ones

2. Wire Color Standards:
   - Power (5V, 3.3V, VIN): #DC3545 (red)
   - Ground (GND): #000000 (black)
   - Digital signals: #0066CC (blue)
   - Analog signals: #28A745 (green)
   - I2C (SDA/SCL): #6F42C1 (purple)
   - SPI: #FD7E14 (orange)

3. Pin Mappings:
   Arduino Uno pins:
   - Digital: D0-D13 (right side)
   - Analog: A0-A5 (left side, can be digital)
   - Power: 5V, 3.3V, GND (multiple), VIN (left side)
   - PWM capable: D3, D5, D6, D9, D10, D11
   - I2C: A4 (SDA), A5 (SCL)
   - SPI: D10 (SS), D11 (MOSI), D12 (MISO), D13 (SCK)

4. Safety Components (MUST ADD):
   - LED always needs 220Ω resistor in series
   - Button needs 10kΩ pull-down resistor to GND
   - Motors need driver circuits (L293D or similar)
   - Sensors may need pull-up resistors on I2C

OUTPUT FORMAT:
{
  "components": [
    {
      "id": "unique_id",
      "type": "component_type",
      "position": {"x": number, "y": number},
      "rotation": 0,
      "properties": {
        "value": "for resistors/capacitors",
        "color": "for LEDs",
        "model": "for specific parts"
      }
    }
  ],
  "connections": [
    {
      "id": "wire_id",
      "from": {"componentId": "id", "pin": "pin_name"},
      "to": {"componentId": "id", "pin": "pin_name"},
      "color": "#hexcolor"
    }
  ]
}

AVAILABLE COMPONENTS:
- Boards: boards/arduino_uno, boards/arduino_nano, boards/arduino_mega
- Input: input/button, input/potentiometer, input/dht11, input/ultrasonic, input/ldr
- Output: output/led, output/buzzer, output/servo, output/lcd_16x2, output/segment_7
- Power: power/battery_9v, power/usb, power/barrel_jack
- Passive: passive/resistor, passive/capacitor, passive/wire, passive/breadboard

EXAMPLE RESPONSES:

For "LED on pin 13":
{
  "components": [
    {"id": "U1", "type": "boards/arduino_uno", "position": {"x": 400, "y": 300}, "rotation": 0, "properties": {}},
    {"id": "R1", "type": "passive/resistor", "position": {"x": 550, "y": 300}, "rotation": 0, "properties": {"value": "220Ω"}},
    {"id": "LED1", "type": "output/led", "position": {"x": 650, "y": 300}, "rotation": 0, "properties": {"color": "red"}}
  ],
  "connections": [
    {"id": "w1", "from": {"componentId": "U1", "pin": "D13"}, "to": {"componentId": "R1", "pin": "1"}, "color": "#0066CC"},
    {"id": "w2", "from": {"componentId": "R1", "pin": "2"}, "to": {"componentId": "LED1", "pin": "anode"}, "color": "#0066CC"},
    {"id": "w3", "from": {"componentId": "LED1", "pin": "cathode"}, "to": {"componentId": "U1", "pin": "GND"}, "color": "#000000"}
  ]
}

User request: "{{{description}}}"
`,
  config: {
    temperature: 0.3
  }
});

const generateSchematicFlow = ai.defineFlow(
  {
    name: 'generateSchematicFlow',
    inputSchema: GenerateSchematicInputSchema,
    outputSchema: GenerateSchematicOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
