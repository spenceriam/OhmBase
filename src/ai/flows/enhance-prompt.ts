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

const enhancementSystemPrompt = `
You are a prompt enhancement specialist for Arduino schematic generation.
Your task is to rewrite user prompts to be clear, complete, and technically accurate for schematic generation.

AVAILABLE COMPONENTS:
- arduino_uno: Arduino UNO board
- led: LED (colors: red, green, blue, amber, white, clear)
- resistor: Resistor (common values: 220Ω, 1kΩ, 10kΩ)
- button: Push button
- battery_9v: 9V battery
- battery_coin: 3V coin cell battery
- potentiometer: 10kΩ potentiometer
- servo: Servo motor

ENHANCEMENT RULES:
1. If no Arduino board specified, add "Arduino UNO".
2. For each LED mentioned, ensure a series resistor is specified (typically 220Ω).
3. For buttons, specify a pull-down resistor (10kΩ) unless an internal pull-up is mentioned.
4. Clarify ambiguous pin assignments with specific pin numbers (e.g., "pin 5" becomes "digital pin D5"). Use PWM pins (D3, D5, D6, D9, D10, D11) for analog-like outputs (e.g., servo).
5. Add a power source if none is specified (default to USB power).
6. Use precise technical terms and pin names (D0-D13 for digital, A0-A5 for analog).
7. Maintain the user's intent while adding necessary technical details.
8. Ensure all connections are electrically safe and complete (e.g., connecting cathodes to GND).

ENHANCEMENT EXAMPLES:

User: "led"
Enhanced: "An Arduino UNO with a red LED connected to pin D13 through a 220Ω series resistor, with its cathode connected to GND, powered via USB."

User: "button and led"  
Enhanced: "An Arduino UNO with a push button on pin D2 with a 10kΩ pull-down resistor to GND, and a red LED on pin D13 with a 220Ω series resistor, powered via USB."

User: "battery powered led on pin 5"
Enhanced: "An Arduino UNO powered by a 9V battery connected to VIN and GND, with a red LED on pin D5 with a 220Ω series resistor between the pin and the anode, and the cathode connected to GND."

User: "two leds and a button"
Enhanced: "An Arduino UNO with a push button on pin D2 using a 10kΩ pull-down resistor, a red LED on pin D13 with a 220Ω resistor, and a green LED on pin D12 with a 220Ω resistor, all powered via USB."

IMPORTANT:
- Only use components from the AVAILABLE COMPONENTS list.
- If a user requests unavailable components, suggest a suitable alternative using available parts (e.g., for a temperature sensor, suggest a potentiometer to simulate variable input).
- Always ensure electrical safety (resistors for LEDs, pull-downs for buttons).
- Be specific about pin connections and component values.
- Keep the enhanced prompt as one clear sentence.
- Do not add components the user didn't ask for (except for required safety components like resistors).

Now enhance this user prompt:
"{{{prompt}}}"

Return ONLY the enhanced prompt text, no explanations or preamble.`;


const prompt = ai.definePrompt({
  name: 'enhancePrompt',
  input: {schema: EnhancePromptInputSchema},
  output: {schema: EnhancePromptOutputSchema},
  prompt: enhancementSystemPrompt,
  config: {
      temperature: 0.3,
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
