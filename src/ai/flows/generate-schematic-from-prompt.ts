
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

const GenerateSchematicInputSchema = z.object({
  description: z.string().describe('A description of the Arduino project.'),
  currentSchematic: GenerateSchematicOutputSchema.optional().describe('The current state of the schematic, if any.'),
});
export type GenerateSchematicInput = z.infer<typeof GenerateSchematicInputSchema>;


export type GenerateSchematicOutput = z.infer<typeof GenerateSchematicOutputSchema>;

export async function generateSchematic(input: GenerateSchematicInput): Promise<GenerateSchematicOutput> {
  return generateSchematicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSchematicPrompt',
  input: {schema: GenerateSchematicInputSchema},
  output: {schema: GenerateSchematicOutputSchema},
  prompt: `You are an Arduino schematic generator and modifier. 
Your primary goal is to generate a complete and valid schematic based on the user's request.

{{#if currentSchematic}}
You are in MODIFICATION MODE. The user wants to change the existing schematic.
- DO NOT start from scratch.
- Modify the CURRENT SCHEMATIC based on the user's request.
- You can add, remove, or update components and connections.
- Return the FULL, NEW schematic state after applying the modifications.

CURRENT SCHEMATIC:
{{{json currentSchematic}}}
{{else}}
You are in CREATION MODE. The user wants a new schematic.
- Create a brand new schematic from the user's description.
{{/if}}

COMPONENT PLACEMENT RULES (for ANY circuit):
1. LAYOUT FLOW - Always arrange left to right:
   - Power sources (batteries) on the FAR LEFT (x: 150-250)
   - Arduino boards in CENTER-LEFT (x: 450-550)
   - Input components (buttons, sensors) ABOVE or LEFT of Arduino
   - Processing components (resistors) in CENTER-RIGHT (x: 700-800)
   - Output components (LEDs, motors) on FAR RIGHT (x: 900-1000)

2. SPACING RULES:
   - Minimum 150px between components horizontally
   - Minimum 100px between components vertically
   - Center everything around y: 400 (middle of 800px canvas)
   - Never overlap components.

3. PIN CONNECTIONS - Use actual Arduino pins:
   - Digital pins: D0 through D13
   - Analog pins: A0 through A5
   - Power pins: 5V, 3.3V, VIN, GND
   - When user says "pin 12" interpret as "D12".

4. SAFETY RULES (always apply):
   - Every LED needs a series resistor (220Ω default).
   - Buttons need pull-down resistors (10kΩ) unless internal pull-up is specified.
   - Never connect an LED directly between power and ground.

5. CONNECTION COLORS:
   - Power connections (5V, VIN, positive): #DC3545 (red)
   - Ground connections (GND, negative): #000000 (black)
   - Digital signal connections: #0066CC (blue)
   - Analog signal connections: #28A745 (green)

6. ID NAMING CONVENTION:
   - Arduino: U1, U2, ...
   - Resistors: R1, R2, ...
   - LEDs: LED1, LED2, ...
   - Buttons: BTN1, BTN2, ...
   - Wires: w1, w2, w3, ...
   - Always use the next available number. If R1 and R2 exist, the next resistor is R3.

AVAILABLE COMPONENTS:
- boards: boards/arduino_uno
- input: input/button, input/potentiometer
- output: output/led
- power: power/battery_9v
- passive: passive/resistor

IMPORTANT: 
- ALWAYS return the complete, final JSON of the entire schematic.
- For modifications, re-include all existing components and connections that were not changed.
- Position components based on their TYPE and ROLE, not hardcoded positions.
- Maintain signal flow from left to right.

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
