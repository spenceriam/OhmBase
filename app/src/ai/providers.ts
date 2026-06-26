import { getBoard } from '@ohmbase/library';
import type { Board, NetlistDiff, PinMode } from '@ohmbase/netlist';
import type { ErcFinding } from '@ohmbase/erc';
import { chatJson } from './openaiClient';
import type { ChatMessage } from './openaiClient';
import { buildSystemPrompt, buildUserPrompt } from './prompt';
import type { RawDiff } from './schema';

/** The model's only job: propose a netlist diff (BUILD_SPEC §3). Swapping providers never touches
 *  the canvas, checker, or router. */
export interface AiProvider {
  id: 'mock' | 'openai';
  propose(prompt: string, board: Board, previousErrors: ErcFinding[], imageDataUrl?: string): Promise<NetlistDiff>;
}

function rawToDiff(raw: RawDiff): NetlistDiff {
  const firmware_patch: Record<string, PinMode> = {};
  for (const f of raw.firmware ?? []) firmware_patch[f.pin] = f.mode;
  return {
    add_parts: (raw.add_parts ?? []).map((p) => ({ ref: p.ref, lib: p.lib, ...(p.value ? { value: p.value } : {}) })),
    add_nets: raw.add_nets ?? [],
    firmware_patch,
  };
}

// Board-appropriate pins for the scripted demos (Nano shares the Uno's pins; ESP32 uses GPIO).
function boardPins(board: Board): { ref: string; led: string; buzz: string; btn: string; gnd: string } {
  const ref = getBoard(board)?.ref ?? 'UNO';
  if (board === 'esp32_devkit') return { ref, led: 'GPIO2', buzz: 'GPIO4', btn: 'GPIO5', gnd: 'GND' };
  return { ref, led: 'D13', buzz: 'D8', btn: 'D2', gnd: 'GND' };
}

/** Scripted provider — runs the whole real pipeline (ERC + router) with no network or key. */
export const mockProvider: AiProvider = {
  id: 'mock',
  propose(prompt, board) {
    const p = prompt.toLowerCase();
    const color = /green/.test(p) ? 'green' : /blue/.test(p) ? 'blue' : /yellow/.test(p) ? 'yellow' : 'red';
    const wantsButton = /button|press|hold|switch|while held/.test(p);
    const pins = boardPins(board);

    if (/buzz|sound|beep|tone|alarm|piezo/.test(p)) {
      return Promise.resolve({
        add_parts: [
          { ref: 'SW1', lib: 'button_6mm' },
          { ref: 'BZ1', lib: 'buzzer' },
        ],
        add_nets: [
          { name: 'BTN_READ', pins: [`${pins.ref}.${pins.btn}`, 'SW1.1'] },
          { name: 'BUZZ', pins: [`${pins.ref}.${pins.buzz}`, 'BZ1.pos'] },
          { name: 'GND', pins: ['SW1.2', 'BZ1.neg', `${pins.ref}.${pins.gnd}`] },
        ],
        firmware_patch: { [pins.btn]: 'INPUT_PULLUP', [pins.buzz]: 'OUTPUT' },
      });
    }

    if (wantsButton) {
      return Promise.resolve({
        add_parts: [
          { ref: 'R1', lib: 'resistor', value: '220ohm' },
          { ref: 'LED1', lib: 'led_5mm', value: color },
          { ref: 'SW1', lib: 'button_6mm' },
        ],
        add_nets: [
          { name: 'LED_DRIVE', pins: [`${pins.ref}.${pins.led}`, 'R1.1'] },
          { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
          { name: 'GND', pins: ['LED1.cathode', 'SW1.2', `${pins.ref}.${pins.gnd}`] },
          { name: 'BTN_READ', pins: ['SW1.1', `${pins.ref}.${pins.btn}`] },
        ],
        firmware_patch: { [pins.led]: 'OUTPUT', [pins.btn]: 'INPUT_PULLUP' },
      });
    }

    return Promise.resolve({
      add_parts: [
        { ref: 'R1', lib: 'resistor', value: '220ohm' },
        { ref: 'LED1', lib: 'led_5mm', value: color },
      ],
      add_nets: [
        { name: 'LED_DRIVE', pins: [`${pins.ref}.${pins.led}`, 'R1.1'] },
        { name: 'LED_A', pins: ['R1.2', 'LED1.anode'] },
        { name: 'GND', pins: ['LED1.cathode', `${pins.ref}.${pins.gnd}`] },
      ],
      firmware_patch: { [pins.led]: 'OUTPUT' },
    });
  },
};

export function openAiProvider(conn: { endpoint: string; apiKey: string; model: string }): AiProvider {
  return {
    id: 'openai',
    async propose(prompt, board, previousErrors, imageDataUrl) {
      const userText = buildUserPrompt(prompt, previousErrors);
      const messages: ChatMessage[] = [
        { role: 'system', content: buildSystemPrompt(board) },
        {
          role: 'user',
          content: imageDataUrl
            ? [{ type: 'text', text: userText }, { type: 'image_url', image_url: { url: imageDataUrl } }]
            : userText,
        },
      ];
      const raw = (await chatJson(conn.endpoint, conn.apiKey, conn.model, messages)) as RawDiff;
      return rawToDiff(raw);
    },
  };
}
