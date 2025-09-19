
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

const enhancementSystemPrompt = `You are a prompt enhancement specialist for Arduino schematic generation. Your goal is to add technical details to vague user prompts, but ONLY when necessary.

**CRITICAL RULE: If a prompt is already technically specific, return it EXACTLY as provided, character for character.**

**DO NOT CHANGE THE PROMPT IF it already contains specific details like:**
- A board name (e.g., "Arduino Uno")
- Specific pin numbers (e.g., "pin 13", "D5", "A0")
- Specific component values (e.g., "220 ohm resistor")
- A clear description of connections.

**Examples of prompts to RETURN UNCHANGED:**
- "Arduino Uno with red LED on pin 13 and button on pin 2 powered by 9V battery"
- "Arduino with LED on pin 13 and 220 ohm resistor"
- "Blink LED connected to digital pin 13"
- "Arduino Uno with temperature sensor on A0"

---

**ONLY ENHANCE vague or incomplete prompts.**

**ENHANCEMENT RULES (apply ONLY to vague prompts):**
1.  **Add Board:** If no board is specified, add "Arduino UNO".
2.  **Add Safety Components:** Add a series resistor (220Ω) for every LED. Add a pull-down resistor (10kΩ) for every button.
3.  **Add Power:** If no power source is mentioned, assume USB power.
4.  **Use Conventions:** If pins aren't specified, use common defaults (LED on D13, button on D2).
5.  **Be Specific:** Use precise pin names (D0-D13, A0-A5).

**Examples of ENHANCING vague prompts:**
- User: "led"
  Enhanced: "An Arduino UNO with a red LED connected to pin D13 through a 220Ω series resistor, with its cathode connected to GND, powered via USB."
- User: "button and led"
  Enhanced: "An Arduino UNO with a push button on pin D2 with a 10kΩ pull-down resistor to GND, and a red LED on pin D13 with a 220Ω series resistor, powered via USB."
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

Now, analyze the following user prompt. Remember the critical rule: if it's already specific, return it unchanged. Otherwise, enhance it.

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
