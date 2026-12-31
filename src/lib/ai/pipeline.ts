import { buildSchematicPrompt, type PromptBuildInput } from './prompt';
import { extractJsonObject } from './llm';
import {
  validateSchematic,
  type NormalizedSchematic,
  type RawSchematic,
} from '@/lib/pins/validate';

export interface PipelineOptions {
  callModel: (prompt: string) => Promise<string>;
  maxAttempts?: number;
  onAttempt?: (attempt: number, errors: string[], warnings: string[]) => void;
}

export interface PipelineResult {
  schematic: NormalizedSchematic;
  warnings: string[];
  errors: string[];
  attempts: number;
  firstAttemptSchematic: NormalizedSchematic | null;
  firstAttemptErrors: string[];
}

/**
 * Netlist-first generation pipeline:
 *   prompt -> model -> parse JSON -> validate/normalise/ERC -> (on fatal errors) repair loop.
 * The repair loop feeds structured validator errors back to the model (bounded attempts).
 */
export async function generateValidatedSchematic(
  input: PromptBuildInput,
  options: PipelineOptions
): Promise<PipelineResult> {
  const maxAttempts = Math.max(1, options.maxAttempts ?? 3);
  let prompt = buildSchematicPrompt(input);
  let lastResult = validateSchematic({ components: [], connections: [] });
  let firstAttemptSchematic: NormalizedSchematic | null = null;
  let firstAttemptErrors: string[] = [];
  let attempts = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    attempts = attempt;
    let text: string;
    try {
      text = await options.callModel(prompt);
    } catch (error) {
      lastResult = {
        schematic: { components: [], connections: [] },
        warnings: [],
        errors: [`Model call failed: ${error instanceof Error ? error.message : String(error)}`],
      };
      options.onAttempt?.(attempt, lastResult.errors, lastResult.warnings);
      break;
    }

    let parsed: RawSchematic | null = null;
    const parseErrors: string[] = [];
    try {
      const json = extractJsonObject(text);
      if (!json || !Array.isArray(json.components) || !Array.isArray(json.connections)) {
        parseErrors.push('Response JSON must contain "components" and "connections" arrays.');
      } else {
        parsed = json as RawSchematic;
      }
    } catch (error) {
      parseErrors.push(`Response was not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
    }

    const result = parsed
      ? validateSchematic(parsed)
      : {
          schematic: { components: [], connections: [] },
          warnings: [],
          errors: parseErrors,
        };

    if (attempt === 1) {
      firstAttemptSchematic = result.schematic;
      firstAttemptErrors = result.errors;
    }
    lastResult = result;
    options.onAttempt?.(attempt, result.errors, result.warnings);

    if (result.errors.length === 0) {
      return {
        schematic: result.schematic,
        warnings: result.warnings,
        errors: [],
        attempts,
        firstAttemptSchematic,
        firstAttemptErrors,
      };
    }

    if (attempt < maxAttempts) {
      prompt =
        buildSchematicPrompt(input) +
        `\n\nYOUR PREVIOUS OUTPUT FAILED VALIDATION:\n${result.errors
          .map((e) => `- ${e}`)
          .join('\n')}\n\nFix every issue and return the complete corrected JSON object.`;
    }
  }

  return {
    schematic: lastResult.schematic,
    warnings: lastResult.warnings,
    errors: lastResult.errors,
    attempts,
    firstAttemptSchematic,
    firstAttemptErrors,
  };
}
