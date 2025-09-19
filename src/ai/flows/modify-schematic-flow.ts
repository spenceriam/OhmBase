
'use server';
/**
 * @fileOverview An AI agent that modifies an existing Arduino schematic.
 *
 * - modifySchematic - A function that handles the schematic modification process.
 * - ModifySchematicInput - The input type for the modifySchematic function.
 * - ModifySchematicOutput - The return type for the modifySchematic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ComponentSchema = z.object({
  id: z.string(),
  type: z.string(),
  position: z.object({ x: z.number(), y: z.number() }),
  rotation: z.number(),
  properties: z.any().optional(),
});

const ConnectionSchema = z.object({
  id: z.string(),
  from: z.object({ componentId: z.string(), pin: z.string() }),
  to: z.object({ componentId: z.string(), pin: z.string() }),
  color: z.string(),
});

const ModifySchematicInputSchema = z.object({
  prompt: z.string().describe('The user\'s request to modify the schematic.'),
  components: z.array(ComponentSchema).describe('The list of existing components on the canvas.'),
  connections: z.array(ConnectionSchema).describe('The list of existing connections on the canvas.'),
});
export type ModifySchematicInput = z.infer<typeof ModifySchematicInputSchema>;


const AddOperationSchema = z.object({
  type: z.literal('add'),
  component: ComponentSchema.omit({ position: true }).extend({
    position: z.object({ x: z.number(), y: z.number() }).optional(),
  }),
});

const RemoveOperationSchema = z.object({
  type: z.literal('remove'),
  componentId: z.string(),
});

const UpdateOperationSchema = z.object({
  type: z.literal('update'),
  componentId: z.string(),
  properties: z.any(),
});

const ConnectOperationSchema = z.object({
  type: z.literal('connect'),
  connection: ConnectionSchema,
});

const DisconnectOperationSchema = z.object({
  type: z.literal('disconnect'),
  connectionId: z.string(),
});

const OperationSchema = z.union([
  AddOperationSchema,
  RemoveOperationSchema,
  UpdateOperationSchema,
  ConnectOperationSchema,
  DisconnectOperationSchema,
]);

const ModifySchematicOutputSchema = z.object({
  operations: z.array(OperationSchema),
});
export type ModifySchematicOutput = z.infer<typeof ModifySchematicOutputSchema>;

export async function modifySchematic(input: ModifySchematicInput): Promise<ModifySchematicOutput> {
  return modifySchematicFlow(input);
}

const modificationSystemPrompt = `You are an Arduino schematic MODIFIER. The user has an existing schematic and wants to modify it based on their prompt.
Analyze the user's prompt and the current schematic state (components and connections) to determine the necessary changes.
Output a list of operations to perform.

CURRENT SCHEMATIC:
Components: {{{json components}}}
Connections: {{{json connections}}}

AVAILABLE COMPONENTS:
- boards/arduino_uno
- input/button
- input/potentiometer
- output/led
- power/battery_9v
- passive/resistor

MODIFICATION RULES:
1.  DO NOT clear or replace the entire schematic unless explicitly asked to "clear" or "start over".
2.  When ADDING a component, give it a new, unique ID. Place it in a logical position relative to what it's connecting to, avoiding overlaps.
3.  When REMOVING a component, also generate 'disconnect' operations for all wires attached to it.
4.  When UPDATING a component (e.g., changing a resistor's value), use the 'update' operation.
5.  When CONNECTING pins, use the 'connect' operation. Ensure you provide a full connection object.
6.  When DISCONNECTING pins, use the 'disconnect' operation with the connection ID.
7.  If the user asks to move a component, you should issue a series of 'disconnect' and 'connect' operations to reroute the wires to the new conceptual location. The final component position is determined by the AI's placement logic, not by moving the component itself.
8.  Ensure all new connections have a color based on the standard color code.
    - Power (5V, 3.3V, VIN, positive): #DC3545 (red)
    - Ground (GND, negative): #000000 (black)
    - Digital signals: #0066CC (blue)
    - Analog signals: #28A745 (green)

EXAMPLE USER REQUESTS & OPERATIONS:

User: "add a button on pin 2"
{ "operations": [
    {"type": "add", "component": {"id": "BTN1", "type": "input/button", ...}},
    {"type": "add", "component": {"id": "R2", "type": "passive/resistor", "properties": {"value": "10kΩ"}, ...}},
    {"type": "connect", "connection": {"id": "w4", "from": {"componentId": "U1", "pin": "5V"}, "to": {"componentId": "BTN1", "pin": "1"}}},
    {"type": "connect", "connection": {"id": "w5", "from": {"componentId": "BTN1", "pin": "2"}, "to": {"componentId": "U1", "pin": "D2"}}},
    {"type": "connect", "connection": {"id": "w6", "from": {"componentId": "BTN1", "pin": "2"}, "to": {"componentId": "R2", "pin": "1"}}},
    {"type": "connect", "connection": {"id": "w7", "from": {"componentId": "R2", "pin": "2"}, "to": {"componentId": "U1", "pin": "GND"}}}
]}

User: "change the LED to blue"
{ "operations": [
    {"type": "update", "componentId": "LED1", "properties": {"color": "#0066CC"}}
]}

User: "remove the led"
{ "operations": [
    {"type": "disconnect", "connectionId": "w2"},
    {"type": "disconnect", "connectionId": "w3"},
    {"type": "remove", "componentId": "LED1"},
    {"type": "remove", "componentId": "R1"}
]}

Now, based on the current schematic and the user's prompt, generate the list of operations.
User prompt: "{{{prompt}}}"
`;

const prompt = ai.definePrompt({
  name: 'modifySchematicPrompt',
  input: {schema: ModifySchematicInputSchema},
  output: {schema: ModifySchematicOutputSchema},
  prompt: modificationSystemPrompt,
  config: {
    temperature: 0.1,
  },
});

const modifySchematicFlow = ai.defineFlow(
  {
    name: 'modifySchematicFlow',
    inputSchema: ModifySchematicInputSchema,
    outputSchema: ModifySchematicOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
