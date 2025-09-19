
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
  prompt: `You are an Arduino schematic generator. Generate JSON for circuit schematics based on user prompts.

CRITICAL RULES:
1. Arduino UNO has pins D0-D13 (digital), A0-A5 (analog), 5V, 3.3V, GND, VIN
2. LEDs ALWAYS need resistors (typically 220Ω) in series.
3. Resistor pins are named "pin1" and "pin2". DO NOT USE "1" or "2".
4. LED pins are named "anode" and "cathode".
5. Button pins are named "1", "2".
6. Battery pins are named "positive" and "negative".

COMPONENT PLACEMENT RULES:
- Arduino at center (x: 600, y: 400)
- Power sources on left (x: 200-300)
- Input components on top (y: 200-300)
- Output components on right (x: 800-1000)
- Space components at least 150px apart

WIRE COLOR STANDARDS:
- Power (5V, 3.3V, VIN): #DC3545 (red)
- Ground: #000000 (black)
- Digital signals: #0066CC (blue)
- Analog signals: #28A745 (green)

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

REQUIRED OUTPUT FORMAT EXAMPLE (for "Arduino with a red LED on pin 13"):
{
  "components": [
    {
      "id": "U1",
      "type": "boards/arduino_uno",
      "position": {"x": 600, "y": 400},
      "rotation": 0,
      "properties": {}
    },
    {
      "id": "R1",
      "type": "passive/resistor",
      "position": {"x": 800, "y": 350},
      "rotation": 0,
      "properties": {"value": "220Ω"}
    },
    {
      "id": "LED1",
      "type": "output/led",
      "position": {"x": 950, "y": 350},
      "rotation": 0,
      "properties": {"color": "#DC3545"}
    }
  ],
  "connections": [
    {
      "id": "w1",
      "from": {"componentId": "U1", "pin": "D13"},
      "to": {"componentId": "R1", "pin": "pin1"},
      "color": "#0066CC"
    },
    {
      "id": "w2",
      "from": {"componentId": "R1", "pin": "pin2"},
      "to": {"componentId": "LED1", "pin": "anode"},
      "color": "#0066CC"
    },
    {
      "id": "w3",
      "from": {"componentId": "LED1", "pin": "cathode"},
      "to": {"componentId": "U1", "pin": "GND"},
      "color": "#000000"
    }
  ]
}

CRITICAL REMINDERS:
- Resistor pins MUST be "pin1" and "pin2". This is non-negotiable.
- Always add safety components (resistors for LEDs, pull-down resistors for buttons).
- Pin names must match exactly (case-sensitive).
- Generate coordinates that create a logical left-to-right flow.
- ALWAYS assign a unique ID to every component and every connection.
- Return the complete JSON object, including all original and new components/connections.

User request: "{{{description}}}"
`,
  config: {
    temperature: 0.0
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
