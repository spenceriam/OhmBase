'use server';
import { generateSchematic, type GenerateSchematicInput } from '@/ai/flows/generate-schematic-from-prompt';
import { enhancePrompt as enhancePromptFlow } from '@/ai/flows/enhance-prompt';
import { generateValidatedSchematic } from '@/lib/ai/pipeline';
import { callJsonLlm, type LlmProvider } from '@/lib/ai/llm';

function resolveAppProvider(): { provider: LlmProvider; model?: string } {
  const raw = (process.env.OHMBASE_LLM_PROVIDER || 'gemini').toLowerCase();
  if (raw === 'nexus' || raw === 'ollama') {
    return { provider: raw, model: process.env.OHMBASE_LLM_MODEL };
  }
  return { provider: 'gemini', model: process.env.OHMBASE_LLM_MODEL };
}

export async function getAiSchematic(
  prompt: string,
  currentSchematic?: GenerateSchematicInput['currentSchematic']
) {
  if (!prompt) {
    return { error: 'Prompt cannot be empty.' };
  }

  try {
    const { provider, model } = resolveAppProvider();
    const callModel = async (fullPrompt: string): Promise<string> => {
      if (provider === 'gemini') {
        const result = await generateSchematic({ description: fullPrompt });
        return JSON.stringify(result);
      }
      const result = await callJsonLlm({ provider, model, prompt: fullPrompt });
      return result.text;
    };

    const result = await generateValidatedSchematic(
      { description: prompt, currentSchematic },
      { callModel, maxAttempts: 3 }
    );

    if (result.schematic.components.length === 0) {
      return {
        error:
          result.errors[0] ||
          'The AI did not return a usable schematic. Please try rephrasing your prompt.',
        warnings: result.warnings,
      };
    }

    return {
      schematic: result.schematic,
      warnings: result.warnings,
      errors: result.errors,
      attempts: result.attempts,
    };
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
