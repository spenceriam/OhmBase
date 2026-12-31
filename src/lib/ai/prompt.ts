import { listLibraryTypes } from '@/lib/pins/registry';

/** Build the exact pin guide from the canonical registry (never hand-maintained). */
export function buildPinGuide(): string {
  const lines: string[] = [];
  for (const entry of listLibraryTypes()) {
    const pins = Object.values(entry.spec.pinDefs ?? {});
    const byType = new Map<string, string[]>();
    for (const pin of pins) {
      if (!byType.has(pin.type)) byType.set(pin.type, []);
      byType.get(pin.type)!.push(pin.id);
    }
    const parts = Array.from(byType.entries()).map(([type, ids]) => `${type}: ${ids.join(', ')}`);
    lines.push(`- ${entry.id} (type "${entry.id}" or "${entry.fullType}"): ${parts.join(' | ')}`);
  }
  return lines.join('\n');
}

export const COMPONENT_LIBRARY_GUIDE = `IMPORTANT COMPONENT TYPES (use exactly these type names):
- arduino_uno: Arduino UNO board
- led: Light-emitting diode
- resistor: Resistor component
- button: 2-pin pushbutton
- battery_9v: 9V battery (use this exact type name)
- potentiometer: Potentiometer

PIN NAMES BY COMPONENT (CRITICAL: USE EXACTLY):
- arduino_uno: D0-D13, A0-A5, 5V, 3.3V, GND, GND_1, GND_2, VIN
  * GND: Digital side ground pin (right side)
  * GND_1, GND_2: Power/analog side ground pins (left side) - use these for left-side components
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

CIRCUIT RULES:
- Every LED MUST have a series current-limiting resistor (220Ω).
- Every button MUST have a pull-up or pull-down resistor (10kΩ).
- Use GND for components on the right of the board and GND_1/GND_2 for components on the left.
- Connect each component pin to exactly one net; do not short power to ground.
- When the user names LED colours, set properties.color: red #DC3545, yellow #FFC107, green #28A745, blue #0066CC.`;

export const EXAMPLE_SCHEMATIC = `{
  "components": [
    { "id": "U1", "type": "arduino_uno", "properties": {} },
    { "id": "R1", "type": "resistor", "properties": {"value": "220Ω"} },
    { "id": "LED1", "type": "led", "properties": {"color": "#DC3545"} }
  ],
  "connections": [
    { "id": "w1", "from": {"componentId": "U1", "pin": "D13"}, "to": {"componentId": "R1", "pin": "pin1"}, "color": "#0066CC"},
    { "id": "w2", "from": {"componentId": "R1", "pin": "pin2"}, "to": {"componentId": "LED1", "pin": "anode"}, "color": "#0066CC"},
    { "id": "w3", "from": {"componentId": "LED1", "pin": "cathode"}, "to": {"componentId": "U1", "pin": "GND"}, "color": "#000000"}
  ]
}`;

export interface PromptBuildInput {
  description: string;
  currentSchematic?: unknown;
}

/** Build the full generation prompt. Shared by the Genkit flow and the gauntlet. */
export function buildSchematicPrompt(input: PromptBuildInput): string {
  const sections: string[] = [
    'You are an Arduino schematic generator. Generate components and connections, but DO NOT specify exact positions.',
    COMPONENT_LIBRARY_GUIDE,
  ];

  if (input.currentSchematic) {
    sections.push(
      `You are in MODIFICATION MODE. The user wants to change the existing schematic.
- The user's request is: "${input.description}"
- The current schematic is provided below.
- You can add, remove, or update components and connections based on the user's request.
- IMPORTANT: Return the FULL, NEW schematic state after applying the modifications. DO NOT return only the changes.
- DO NOT include position coordinates - the layout engine will handle positioning automatically.

CURRENT SCHEMATIC:
${JSON.stringify(input.currentSchematic)}`
    );
  } else {
    sections.push(
      `You are in CREATION MODE. The user wants a new schematic based on this description: "${input.description}"
- Create a brand new schematic from the user's description.
- DO NOT include position coordinates - the layout engine will handle positioning automatically.`
    );
  }

  sections.push(`EXAMPLE OUTPUT for "Arduino with LED on pin 13":
${EXAMPLE_SCHEMATIC}`);

  sections.push(`CRITICAL REMINDERS:
- ALWAYS assign a unique ID to every component and every connection.
- Resistor pins MUST be "pin1" and "pin2".
- Battery pins MUST be "positive" and "negative".
- Use ONLY pin names listed above for each component — never invent pin names.
- Use the exact component type names listed above.
- Always add safety components (resistors for LEDs, pull-down resistors for buttons).
- Return the complete JSON object.
- DO NOT include position coordinates.`);

  return sections.join('\n\n');
}
