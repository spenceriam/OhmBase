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

const GenerateSchematicOutputSchema = z.object({
  schematic: z.string().describe('The generated Arduino schematic diagram in a suitable format (e.g., SVG).'),
});
export type GenerateSchematicOutput = z.infer<typeof GenerateSchematicOutputSchema>;

export async function generateSchematic(input: GenerateSchematicInput): Promise<GenerateSchematicOutput> {
  return generateSchematicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSchematicPrompt',
  input: {schema: GenerateSchematicInputSchema},
  output: {schema: GenerateSchematicOutputSchema},
  prompt: `You are an expert in generating Arduino schematic diagrams.  Given the user's description of their Arduino project, generate a schematic diagram.

Description: {{{description}}}

Output the schematic diagram in SVG format. Ensure the SVG is well-formatted and includes necessary components and connections based on the description.  Make sure the schematic is clear and easy to understand. Be concise and avoid unnecessary elements.  Pay close attention to detail and make sure you only include components that are mentioned in the project description.
`,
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
