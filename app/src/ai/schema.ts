// JSON Schema for the model's structured output. The model emits CONNECTIVITY ONLY — never
// geometry (BUILD_SPEC §3). Shaped to satisfy OpenAI strict structured-output (all keys required,
// additionalProperties:false, no dynamic-key maps — firmware is an array, mapped to a record).

export const NETLIST_DIFF_SCHEMA = {
  name: 'netlist_diff',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['add_parts', 'add_nets', 'firmware'],
    properties: {
      add_parts: {
        type: 'array',
        description: 'Parts to add. lib must be a library part id; ref is a unique designator.',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['ref', 'lib', 'value'],
          properties: {
            ref: { type: 'string' },
            lib: { type: 'string' },
            value: { type: 'string', description: 'Optional value, or empty string.' },
          },
        },
      },
      add_nets: {
        type: 'array',
        description: 'Electrical nets. Each pin is "REF.pin", e.g. "UNO.D13" or "R1.1".',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['name', 'pins'],
          properties: {
            name: { type: 'string' },
            pins: { type: 'array', items: { type: 'string' } },
          },
        },
      },
      firmware: {
        type: 'array',
        description: 'pinMode declarations for board pins used in code.',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['pin', 'mode'],
          properties: {
            pin: { type: 'string' },
            mode: { type: 'string', enum: ['OUTPUT', 'INPUT', 'INPUT_PULLUP', 'INPUT_PULLDOWN'] },
          },
        },
      },
    },
  },
} as const;

/** Raw shape the model returns (firmware as array). */
export interface RawDiff {
  add_parts: Array<{ ref: string; lib: string; value?: string }>;
  add_nets: Array<{ name: string; pins: string[] }>;
  firmware: Array<{ pin: string; mode: 'OUTPUT' | 'INPUT' | 'INPUT_PULLUP' | 'INPUT_PULLDOWN' }>;
}
