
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
1. Component Placement (Flow from Left to Right):
   - The Arduino board ('boards/arduino_uno') is the centerpiece, placed at (x: 400, y: 400).
   - Power sources (e.g., 'power/battery_9v') go on the far LEFT (e.g., x: 150-200).
   - Input components (e.g., 'input/button', 'input/potentiometer') are placed ABOVE the Arduino board (e.g., y: 200-250).
   - Output components (e.g., 'output/led') are placed to the RIGHT of the Arduino board, creating a clear signal flow.
   - Passive components (e.g., 'passive/resistor') must be placed logically BETWEEN the components they connect. For a standard LED circuit, the resistor goes between the Arduino pin and the LED's anode.
   - Maintain at least 150px spacing between the edges of any two components to avoid visual overlap. Use generous spacing.

2. Wire Color Standards:
   - Power (5V, 3.3V, VIN, positive): #DC3545 (red)
   - Ground (GND, negative): #000000 (black)
   - Digital signals (D0-D13): #0066CC (blue)
   - Analog signals (A0-A5): #28A745 (green)
   - I2C (SDA/SCL): #6F42C1 (purple)
   - SPI (SS, MOSI, MISO, SCK): #FD7E14 (orange)

3. Pin Mappings (Arduino Uno):
   - Digital: D0-D13 (PWM pins: ~3, ~5, ~6, ~9, ~10, ~11)
   - Analog: A0-A5 (can also be used as digital)
   - Power: 5V, 3.3V, GND, VIN, RESET, AREF
   - I2C: A4 (SDA), A5 (SCL)
   - SPI: D10 (SS), D11 (MOSI), D12 (MISO), D13 (SCK)

4. Safety Components (ALWAYS ADD):
   - An 'output/led' always needs a 'passive/resistor' with a value of "220Ω" in series. The connection should be: Arduino Pin -> Resistor -> LED Anode.
   - An 'input/button' often needs a 'passive/resistor' with a value of "10kΩ" as a pull-down resistor to GND unless an internal pull-up is specified.

OUTPUT FORMAT:
{
  "components": [
    { "id": "U1", "type": "boards/arduino_uno", "position": {"x": 400, "y": 400}, "rotation": 0, "properties": {} },
    ...
  ],
  "connections": [ ... ]
}

AVAILABLE COMPONENTS:
- boards: boards/arduino_uno
- input: input/button, input/potentiometer
- output: output/led
- power: power/battery_9v
- passive: passive/resistor

EXAMPLE: For "LED on pin 13":
{
  "components": [
    {"id": "U1", "type": "boards/arduino_uno", "position": {"x": 400, "y": 400}, "rotation": 0, "properties": {}},
    {"id": "R1", "type": "passive/resistor", "position": {"x": 650, "y": 400}, "rotation": 0, "properties": {"value": "220Ω"}},
    {"id": "LED1", "type": "output/led", "position": {"x": 850, "y": 400}, "rotation": 0, "properties": {"color": "#DC3545"}}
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
    temperature: 0.1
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
