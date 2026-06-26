// Compile service: turns a generated .ino into a real .hex for AVR8js. There is no in-browser
// avr-gcc, so this is a pluggable endpoint (BYO) — point it at a self-hosted arduino-cli build
// server or a hosted compile API, exactly like the BYO AI provider. The endpoint receives
// { sketch, fqbn } and returns { hex } (Intel HEX) or { error }.
export type CompileResult = { ok: true; hex: string } | { ok: false; error: string };

export interface CompileService {
  compile(code: string, fqbn: string): Promise<CompileResult>;
}

/** Fully-qualified board names for arduino-cli. */
export const FQBN: Record<string, string> = {
  arduino_uno_r3: 'arduino:avr:uno',
  arduino_nano: 'arduino:avr:nano',
  esp32_devkit: 'esp32:esp32:esp32',
};

/** AVR8js can only execute AVR (ATmega) firmware — ESP32 is Xtensa and falls back to the approximate model. */
export function isAvrBoard(board: string): boolean {
  return board === 'arduino_uno_r3' || board === 'arduino_nano';
}

export function httpCompileService(endpoint: string): CompileService {
  return {
    async compile(code, fqbn) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sketch: code, fqbn }),
        });
        if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}` };
        const data = (await res.json()) as { hex?: string; error?: string };
        if (data.hex) return { ok: true, hex: data.hex };
        return { ok: false, error: data.error ?? 'Compile service returned no hex' };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Compile request failed' };
      }
    },
  };
}
