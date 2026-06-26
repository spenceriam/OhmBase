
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
  }).optional(),
  rotation: z.number().optional().describe('Rotation in degrees: 0, 90, 180, or 270.'),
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
  prompt: `You are an Arduino schematic generator. Generate components and connections, but DO NOT specify exact positions.

IMPORTANT COMPONENT TYPES (use exactly these type names):
- arduino_uno: Arduino UNO board
- led: Light-emitting diode
- resistor: Resistor component
- button: 2-pin pushbutton
- battery_9v: 9V battery (use this exact type name)
- potentiometer: Potentiometer

PIN NAMES BY COMPONENT (CRITICAL: USE EXACTLY):
- arduino_uno: D0-D13, A0-A5, 5V, 3.3V, GND, GND_1, GND_2, VIN
  * GND: Digital side ground pin (right side)
  * GND_1, GND_2: Power/analog side ground pins (left side) - use for better layout
- led: "anode", "cathode"
- resistor: "pin1", "pin2"
- battery_9v: "positive", "negative"
- button: "1", "2"
- potentiometer: "VCC", "WIPER", "GND"

WIRE COLOR STANDARDS:
- Power (5V, 3.3V, VIN): #DC3545 (red)
- Ground: #000000 (black)
- Digital signals: #0066CC (blue)
- Analog signals: #28A745 (green)

{{#if currentSchematic}}
You are in MODIFICATION MODE. The user wants to change the existing schematic.
- The user's request is: "{{{description}}}"
- The current schematic is provided below.
- You can add, remove, or update components and connections based on the user's request.
- IMPORTANT: Return the FULL, NEW schematic state after applying the modifications. DO NOT return only the changes.
- DO NOT include position coordinates - the layout engine will handle positioning automatically.

CURRENT SCHEMATIC:
{{{json currentSchematic}}}
{{else}}
You are in CREATION MODE. The user wants a new schematic based on this description: "{{{description}}}"
- Create a brand new schematic from the user's description.
- DO NOT include position coordinates - the layout engine will handle positioning automatically.
{{/if}}

EXAMPLE OUTPUT for "Arduino with LED on pin 13 and button on pin 2":
{
  "components": [
    {
      "id": "U1",
      "type": "arduino_uno",
      "properties": {}
    },
    {
      "id": "BTN1",
      "type": "button",
      "properties": {}
    },
    {
      "id": "R1",
      "type": "resistor",
      "properties": {"value": "220Ω"}
    },
    {
      "id": "R2",
      "type": "resistor",
      "properties": {"value": "10kΩ"}
    },
    {
      "id": "LED1",
      "type": "led",
      "properties": {"color": "#DC3545"}
    }
  ],
  "connections": [
    { "id": "w3", "from": {"componentId": "U1", "pin": "D13"}, "to": {"componentId": "R1", "pin": "pin1"}, "color": "#0066CC"},
    { "id": "w4", "from": {"componentId": "R1", "pin": "pin2"}, "to": {"componentId": "LED1", "pin": "anode"}, "color": "#0066CC"},
    { "id": "w5", "from": {"componentId": "LED1", "pin": "cathode"}, "to": {"componentId": "U1", "pin": "GND"}, "color": "#000000"},
    { "id": "w6", "from": {"componentId": "U1", "pin": "5V"}, "to": {"componentId": "BTN1", "pin": "1"}, "color": "#DC3545"},
    { "id": "w7", "from": {"componentId": "BTN1", "pin": "2"}, "to": {"componentId": "U1", "pin": "D2"}, "color": "#0066CC"},
    { "id": "w8", "from": {"componentId": "BTN1", "pin": "2"}, "to": {"componentId": "R2", "pin": "pin1"}, "color": "#0066CC"},
    { "id": "w9", "from": {"componentId": "R2", "pin": "pin2"}, "to": {"componentId": "U1", "pin": "GND_1"}, "color": "#000000"}
  ]
}

CRITICAL REMINDERS:
- ALWAYS assign a unique ID to every component and every connection.
- Resistor pins MUST be "pin1" and "pin2".
- Battery pins MUST be "positive" and "negative".
- Use the exact component type names listed above.
- Always add safety components (resistors for LEDs, pull-down resistors for buttons).
- Return the complete JSON object.
- DO NOT include position coordinates.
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
