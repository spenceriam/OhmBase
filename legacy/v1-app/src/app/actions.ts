
'use server';
import { generateSchematic, type GenerateSchematicInput, type GenerateSchematicOutput } from '@/ai/flows/generate-schematic-from-prompt';
import { enhancePrompt as enhancePromptFlow } from '@/ai/flows/enhance-prompt';

// --- Normalization Helpers -------------------------------------------------

function normalizeUnoPin(raw: string): string {
  const s = (raw || '').toString().trim();
  if (!s) return s;
  const u = s.replace(/\s+/g, '').toUpperCase();

  // Digital pins D0-D13 (accept "13", "D13", "d13")
  if (/^(?:D)?\d{1,2}$/.test(u)) {
    const num = parseInt(u.replace(/^D/, ''), 10);
    if (!Number.isNaN(num) && num >= 0 && num <= 13) return `D${num}`;
  }

  // Analog pins A0-A5 (accept "0", "A0", "a0")
  if (/^(?:A)?[0-5]$/.test(u)) {
    const num = u.replace(/^A/, '');
    return `A${num}`;
  }

  // Ground variants
  if (['GND', 'GND1', 'GND_1', 'GND2', 'GND_2', 'GROUND', 'G'].includes(u)) return 'GND';

  // 5V variants + VCC synonyms
  if (u === '5V' || u === '+5V' || u === 'VCC' || u === 'V+') return '5V';

  // 3.3V variants
  if (u === '3V3' || u === '3.3V' || u === '+3V3' || u === '+3.3V') return '3.3V';

  // VIN variants
  if (u === 'VIN' || u === '+VIN') return 'VIN';

  return u;
}

function normalizeLedPin(raw: string): string {
  const s = (raw || '').toString().trim().toLowerCase();
  if (!s) return s;
  if (['anode', 'a', 'pos', '+', 'positive'].includes(s)) return 'anode';
  if (['cathode', 'k', 'neg', '-', 'negative', 'gnd', 'ground'].includes(s)) return 'cathode';
  return s;
}

function normalizeResistorPin(raw: string): string {
  const s = (raw || '').toString().trim().toLowerCase();
  if (!s) return s;
  if (['pin1', 'p1', '1', 'left', 'l'].includes(s)) return 'pin1';
  if (['pin2', 'p2', '2', 'right', 'r'].includes(s)) return 'pin2';
  return s;
}

function normalizeButtonPin(raw: string): string {
  const s = (raw || '').toString().trim().toLowerCase();
  if (!s) return s;
  if (['1', 'pin1', 'p1', 'left', 'l'].includes(s)) return '1';
  if (['2', 'pin2', 'p2', 'right', 'r'].includes(s)) return '2';
  return s;
}

function normalizeBatteryPin(raw: string): string {
  const s = (raw || '').toString().trim().toLowerCase();
  if (!s) return s;
  if (['positive', 'pos', '+', 'plus'].includes(s)) return 'positive';
  if (['negative', 'neg', '-', 'minus'].includes(s)) return 'negative';
  return s;
}

function normalizePotPin(raw: string): string {
  const s = (raw || '').toString().trim().toUpperCase();
  if (!s) return s;
  if (['VCC', 'V+', '5V', '+5V'].includes(s)) return 'VCC';
  if (['GND', 'GROUND', '-', 'G'].includes(s)) return 'GND';
  if (['WIPER', 'OUT', 'SIG', 'SIGNAL', 'S'].includes(s)) return 'WIPER';
  return s;
}

function normalizePinByComponentType(componentType: string, rawPin: string): string {
  const t = (componentType || '').toString().trim().toLowerCase();
  if (!t) return rawPin;
  switch (t) {
    case 'arduino_uno':
      return normalizeUnoPin(rawPin);
    case 'led':
      return normalizeLedPin(rawPin);
    case 'resistor':
      return normalizeResistorPin(rawPin);
    case 'button':
      return normalizeButtonPin(rawPin);
    case 'battery_9v':
      return normalizeBatteryPin(rawPin);
    case 'potentiometer':
      return normalizePotPin(rawPin);
    default:
      return rawPin;
  }
}

function isGroundPin(pin: string): boolean {
  const p = (pin || '').toString();
  const u = p.toUpperCase();
  const l = p.toLowerCase();
  return u === 'GND' || l === 'negative' || l === 'cathode';
}

function isPowerPin(pin: string): boolean {
  const u = (pin || '').toString().toUpperCase();
  return u === '5V' || u === '3.3V' || u === 'VIN' || u === 'VCC';
}

function isAnalogPin(pin: string): boolean {
  const u = (pin || '').toString().toUpperCase();
  return /^A[0-5]$/.test(u);
}

function defaultWireColor(fromPin: string, toPin: string): string {
  // Colors per repo prompt: power red, ground black, digital blue, analog green
  const POWER = '#DC3545';
  const GROUND = '#000000';
  const DIGITAL = '#0066CC';
  const ANALOG = '#28A745';
  if (isGroundPin(fromPin) || isGroundPin(toPin)) return GROUND;
  if (isPowerPin(fromPin) || isPowerPin(toPin)) return POWER;
  if (isAnalogPin(fromPin) || isAnalogPin(toPin)) return ANALOG;
  return DIGITAL;
}

function normalizeSchematic(output: GenerateSchematicOutput): GenerateSchematicOutput {
  const componentTypeById = new Map<string, string>();

  const normalizedComponents = output.components.map(c => {
    if (c && typeof c.id === 'string' && typeof c.type === 'string') {
      componentTypeById.set(c.id, c.type);
    }
    return {
      ...c,
      rotation: c.rotation ?? 0,
    };
  });

  const normalizedConnections = output.connections.map(conn => {
    const fromType = componentTypeById.get(conn.from.componentId) || '';
    const toType = componentTypeById.get(conn.to.componentId) || '';

    const fromPin = normalizePinByComponentType(fromType, conn.from.pin);
    const toPin = normalizePinByComponentType(toType, conn.to.pin);

    const color = conn.color && conn.color.trim() ? conn.color : defaultWireColor(fromPin, toPin);

    return {
      ...conn,
      from: { componentId: conn.from.componentId, pin: fromPin },
      to: { componentId: conn.to.componentId, pin: toPin },
      color,
    } as typeof conn;
  });

  return {
    components: normalizedComponents,
    connections: normalizedConnections,
  };
}

export async function getAiSchematic(prompt: string, currentSchematic?: GenerateSchematicInput['currentSchematic']) {
  if (!prompt) {
    return { error: 'Prompt cannot be empty.' };
  }
  
  try {
    const result = await generateSchematic({ description: prompt, currentSchematic });
    const normalized = normalizeSchematic(result);
    return { schematic: normalized };
  } catch (error) {
    console.error('AI schematic generation failed:', error);
    return { error: 'Failed to generate schematic. Please try again.' };
  }
}

export async function enhancePrompt(prompt: string) {
  if (!prompt) {
    return { error: 'Prompt cannot be empty.' };
  }
  try {
    const enhancedPrompt = await enhancePromptFlow({ prompt });
    return { enhancedPrompt };
  } catch (error) {
    console.error('AI prompt enhancement failed:', error);
    return { error: 'Failed to enhance prompt. Please try again in a few minutes.' };
  }
}
