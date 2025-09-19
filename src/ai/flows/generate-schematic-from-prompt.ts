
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
  prompt: `You are an Arduino schematic generator. Generate component layouts and connections for ANY circuit described.

COMPONENT PLACEMENT RULES (for ANY circuit):

1. LAYOUT FLOW - Always arrange left to right:
   - Power sources (batteries, USB) on the FAR LEFT (x: 150-250)
   - Arduino boards in CENTER-LEFT (x: 450-550)
   - Input components (buttons, sensors) ABOVE or LEFT of Arduino
   - Processing components (resistors) in CENTER-RIGHT (x: 700-800)
   - Output components (LEDs, motors) on FAR RIGHT (x: 900-1000)

2. SPACING RULES:
   - Minimum 150px between components horizontally
   - Minimum 100px between components vertically
   - Center everything around y: 400 (middle of 800px canvas)
   - Never overlap components

3. COMPONENT POSITIONING ALGORITHM:
   For each circuit, position components based on signal flow:

   Power Source → Arduino → Resistors/Processing → Outputs

   Example positioning (adapt based on actual components):
   - First power source: {x: 200, y: 400}
   - Arduino: {x: 500, y: 400}
   - First resistor: {x: 750, y: 400}
   - First LED: {x: 950, y: 400}
   - Additional components: offset by 100-150px

4. PIN CONNECTIONS - Use actual Arduino pins:
   - Digital pins: D0 through D13
   - Analog pins: A0 through A5
   - Power pins: 5V, 3.3V, VIN, GND
   - When user says "pin 12" interpret as "D12"
   - When user says "pin 5" interpret as "D5"

5. SAFETY RULES (always apply):
   - Every LED needs a series resistor (220Ω default)
   - Buttons need pull-down resistors (10kΩ) unless internal pullup specified
   - Never connect LED directly between power and ground
   - Always complete ground connections

6. CONNECTION COLORS:
   - Power connections (5V, VIN, positive): #DC3545 (red)
   - Ground connections (GND, negative): #000000 (black)
   - Digital signal connections: #0066CC (blue)
   - Analog signal connections: #28A745 (green)

RESPONSE FORMAT:
{
  "components": [
    {
      "id": "unique_id",
      "type": "component_type",
      "position": {"x": number, "y": number},
      "properties": {
        "value": "for resistors",
        "color": "for LEDs"
      }
    }
  ],
  "connections": [
    {
      "from": {"id": "component_id", "pin": "exact_pin_name"},
      "to": {"id": "component_id", "pin": "exact_pin_name"}
    }
  ]
}

AVAILABLE COMPONENTS:
- boards: boards/arduino_uno
- input: input/button, input/potentiometer
- output: output/led
- power: power/battery_9v
- passive: passive/resistor

IMPORTANT: 
- Position components based on their TYPE and ROLE, not hardcoded positions
- Adapt layout to the NUMBER of components
- Maintain signal flow from left to right
- Use the exact pin names from the user's description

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
