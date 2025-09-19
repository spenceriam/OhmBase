
'use server';
import { generateSchematic, type GenerateSchematicInput } from '@/ai/flows/generate-schematic-from-prompt';
import { enhancePrompt as enhancePromptFlow } from '@/ai/flows/enhance-prompt';

export async function getAiSchematic(prompt: string, currentSchematic?: GenerateSchematicInput['currentSchematic']) {
  if (!prompt) {
    return { error: 'Prompt cannot be empty.' };
  }
  
  try {
    const result = await generateSchematic({ description: prompt, currentSchematic });
    return { schematic: result };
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
