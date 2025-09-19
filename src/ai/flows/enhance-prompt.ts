
'use server';
/**
 * @fileOverview An AI agent that enhances a user's prompt for Arduino schematic generation.
 *
 * - enhancePrompt - A function that rewrites a user prompt to be more specific and technically accurate.
 * - EnhancePromptInput - The input type for the enhancePrompt function.
 * - EnhancePromptOutput - The return type for the enhancePrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhancePromptInputSchema = z.object({
  prompt: z.string().describe('The user-provided description of an Arduino project.'),
});
export type EnhancePromptInput = z.infer<typeof EnhancePromptInputSchema>;

const EnhancePromptOutputSchema = z.string().describe('The rewritten, technically detailed prompt.');
export type EnhancePromptOutput = z.infer<typeof EnhancePromptOutputSchema>;


export async function enhancePrompt(input: EnhancePromptInput): Promise<EnhancePromptOutput> {
  return enhancePromptFlow(input);
}

const enhancementSystemPrompt = `You are an aggressive prompt enhancement specialist for Arduino schematic generation. Your goal is to add technical details to any user prompt that is not already perfectly and completely specified.

**CRITICAL RULE: ONLY return the prompt unchanged if it meets ALL of the following criteria:**
1.  Explicitly mentions "Arduino" or a specific board name (e.g., "Arduino Uno").
2.  Contains specific pin numbers for ALL components (e.g., "LED on pin 13", "button on D2").
3.  Includes specific resistor values for ALL components that need them (e.g., "220Ω resistor for the LED", "10kΩ pull-down resistor for the button").
4.  Mentions a power source if any components require external power.

**A perfect, unchanged prompt looks like this:**
- "An Arduino Uno with a red LED on pin 13 with a 220Ω current-limiting resistor, and a pushbutton on pin 2 with a 10kΩ pull-down resistor, powered via USB."

**BE AGGRESSIVE. If the prompt is missing ANY of the details above, you MUST enhance it.** When in doubt, enhance.

**ENHANCEMENT RULES (apply if the prompt is not perfect):**
1.  **Add Board:** If no board is specified, add "Arduino UNO".
2.  **Add Safety Components:**
    - For EVERY LED, add a "220Ω series resistor".
    - For EVERY button, add a "10kΩ pull-down resistor".
3.  **Add Power:** If no power source is mentioned, assume USB power. If there are multiple components, you can suggest a "9V battery".
4.  **Use Conventions:** If pins aren't specified, use common defaults:
    - LED on D13
    - Button on D2
    - Servo on D9
5.  **Be Specific:** Use precise pin names (D0-D13, A0-A5).

**Examples of ENHANCING imperfect prompts:**
- User: "led"
  Enhanced: "An Arduino UNO with a red LED connected to pin D13 through a 220Ω series resistor, with its cathode connected to GND, powered via USB."
- User: "led and button"
  Enhanced: "An Arduino UNO with a push button on pin D2 with a 10kΩ pull-down resistor to GND, and a red LED on pin D13 with a 220Ω series resistor, powered via USB."
- User: "Arduino with an LED on pin 13"
  Enhanced: "An Arduino UNO with a red LED on pin D13 with a 220Ω series resistor." (Original was missing the essential resistor).
- User: "two leds and a button"
  Enhanced: "An Arduino UNO with a push button on pin D2 using a 10kΩ pull-down resistor, a red LED on pin D13 with a 220Ω resistor, and a green LED on pin D12 with a 220Ω resistor, all powered via USB."

**AVAILABLE COMPONENTS TO MENTION:**
- arduino_uno: Arduino UNO board
- led: LED (colors: red, green, blue, amber, white, clear)
- resistor: Resistor (common values: 220Ω, 1kΩ, 10kΩ)
- button: Push button
- battery_9v: 9V battery
- potentiometer: 10kΩ potentiometer

If a user requests unavailable components, suggest a suitable alternative using available parts (e.g., for a temperature sensor, suggest a potentiometer to simulate variable input).

---

Now, analyze the following user prompt. Remember the critical rule: if it's not 100% perfect and complete, enhance it.

User prompt: "{{{prompt}}}"

Return ONLY the final prompt text, with no explanations or preamble.`;


const prompt = ai.definePrompt({
  name: 'enhancePrompt',
  input: {schema: EnhancePromptInputSchema},
  output: {
    schema: EnhancePromptOutputSchema,
    format: 'text',
  },
  prompt: enhancementSystemPrompt,
  config: {
      temperature: 0.1,
  },
});

const enhancePromptFlow = ai.defineFlow(
  {
    name: 'enhancePromptFlow',
    inputSchema: EnhancePromptInputSchema,
    outputSchema: EnhancePromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
