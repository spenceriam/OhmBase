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
  prompt: `You are an expert Arduino circuit designer. Convert the user's natural language description into a JSON object representing the schematic.

RULES:
1. The component 'type' should be a path like 'category/component_id'. For example, an Arduino Uno is 'boards/arduino_uno' and an LED is 'output/led'.
2. Always place the main Arduino board first at position {x: 400, y: 300}.
3. Arrange other components logically around the board with at least 150px spacing to avoid overlap. Do not let components or wires overlap.
4. Add safety components automatically:
   - A 'passive/resistor' with value '220Ω' for each 'output/led'.
   - A 'passive/resistor' with value '10kΩ' for each 'input/button' as a pull-down resistor unless specified otherwise.
5. Use standard pin assignments when not specified:
   - First LED: pin D13
   - First Button: pin D2
   - Servo: pin D9
   - I2C devices (like lcd_16x2): A4 (SDA), A5 (SCL)
6. Color code wires based on their function for a light background:
   - Power (5V, 3.3V, VIN): #D32F2F (dark red)
   - Ground (GND): #000000 (black)
   - Digital signals: #F57C00 (orange)
   - Analog signals: #388E3C (dark green)
   - I2C/SPI signals: #1976D2 (dark blue)
7. Ensure all 'id' fields for components and connections are unique strings.
8. For LED colors, use one of the provided hex codes: #FF1744 (red), #76FF03 (green), #2979FF (blue), #FFC400 (yellow), #FFFFFF (white).

AVAILABLE COMPONENTS:
- Boards: boards/arduino_uno, boards/arduino_nano, boards/arduino_mega
- Input: input/button, input/potentiometer, input/dht11, input/ultrasonic, input/ldr
- Output: output/led, output/buzzer, output/servo, output/lcd_16x2, output/segment_7
- Power: power/battery_9v, power/usb, power/barrel_jack
- Passive: passive/resistor, passive/capacitor, passive/wire, passive/breadboard

Example 1: "LED on pin 13"
Gives: Arduino Uno, one LED, and one 220Ω resistor. The LED's anode is connected to pin D13. The resistor connects the LED's cathode to GND.

Example 2: "Button and buzzer"
Gives: Arduino Uno, one button, one 10kΩ resistor, and one buzzer. The button is connected to pin D2 and to 5V. The pull-down resistor connects the button pin to GND. The buzzer is on pin D8.

User request: "{{{description}}}"
`,
  config: {
    temperature: 0.2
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
