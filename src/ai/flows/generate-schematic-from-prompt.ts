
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
import {COMPONENT_LIBRARY_GUIDE, EXAMPLE_SCHEMATIC} from '@/lib/ai/prompt';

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

${COMPONENT_LIBRARY_GUIDE}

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

EXAMPLE OUTPUT for "Arduino with LED on pin 13":
${EXAMPLE_SCHEMATIC}

CRITICAL REMINDERS:
- ALWAYS assign a unique ID to every component and every connection.
- Resistor pins MUST be "pin1" and "pin2".
- Battery pins MUST be "positive" and "negative".
- Use ONLY pin names listed above for each component — never invent pin names.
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
