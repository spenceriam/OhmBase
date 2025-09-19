
'use server';
import { generateSchematic } from '@/ai/flows/generate-schematic-from-prompt';
import { enhancePrompt as enhancePromptFlow } from '@/ai/flows/enhance-prompt';
import { modifySchematic, type ModifySchematicInput } from '@/ai/flows/modify-schematic-flow';

export async function getAiSchematic(description: string) {
  if (!description) {
    return { error: 'Prompt cannot be empty.' };
  }
  
  try {
    const result = await generateSchematic({ description });
    return { schematic: result };
  } catch (error) {
    console.error('AI schematic generation failed:', error);
    return { error: 'Failed to generate schematic. Please try again.' };
  }
}

export async function modifyAiSchematic(input: ModifySchematicInput) {
    if (!input.prompt) {
      return { error: 'Prompt cannot be empty.' };
    }
  
    try {
      const result = await modifySchematic(input);
      return { modifications: result };
    } catch (error) {
      console.error('AI schematic modification failed:', error);
      return { error: 'Failed to modify schematic. Please try again.' };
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
