import { BOARDS, PARTS } from '@ohmbase/library';
import type { Board } from '@ohmbase/netlist';
import type { ErcFinding } from '@ohmbase/erc';

/** Library + board catalog injected so the model only ever fills connections between KNOWN pins. */
function catalog(board: Board): string {
  const b = BOARDS[board];
  const parts = Object.values(PARTS)
    .map((p) => `- ${p.id} (${p.name}); pins: ${p.pins.map((pin) => pin.id).join(', ')}${p.values ? `; values: ${p.values.join(', ')}` : ''}`)
    .join('\n');
  const boardPins = b
    ? b.pins.map((p) => `${p.id}${p.capabilities?.pwm ? ' (PWM)' : ''}${p.role === 'analog' ? ' (analog)' : ''}`).join(', ')
    : '';
  return `BOARD ${b?.ref ?? 'UNO'} (${b?.name ?? board}) pins: ${boardPins}\n\nPARTS LIBRARY:\n${parts}`;
}

export function buildSystemPrompt(board: Board): string {
  return [
    'You are OhmBase, an expert electronics assistant. You translate a plain-language circuit idea',
    'into a structured NETLIST DIFF — a list of parts and pin-to-pin connections. You NEVER draw,',
    'place geometry, or invent parts or pins. Use ONLY parts and pins from the catalog below.',
    '',
    'Rules you MUST follow (a deterministic checker will reject violations):',
    '- Every LED needs a series resistor (220Ω typical at 5V) between the driving pin and the LED anode.',
    '- LEDs are polarized: anode toward the driver/supply, cathode toward GND.',
    '- A button read with INPUT_PULLUP must switch the pin to GND (not to 5V).',
    '- Reference board pins as "<BOARDREF>.<PIN>" (e.g. "UNO.D13"); part pins as "<REF>.<pin>".',
    '- Give each part a unique ref (R1, LED1, SW1, …). Set firmware pinMode for every board pin you use.',
    '',
    catalog(board),
    '',
    'Return ONLY the JSON described by the schema. No prose.',
  ].join('\n');
}

export function buildUserPrompt(prompt: string, previousErrors: ErcFinding[]): string {
  if (previousErrors.length === 0) return `Design this circuit:\n${prompt}`;
  const errs = previousErrors.map((e) => `- [${e.machine.code}] ${e.human}`).join('\n');
  return [
    `Your previous netlist failed the electrical rule check. Fix these and return a corrected netlist:`,
    errs,
    '',
    `Original request: ${prompt}`,
  ].join('\n');
}
