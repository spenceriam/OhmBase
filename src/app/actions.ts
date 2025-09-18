'use server';
import { generateSchematic } from '@/ai/flows/generate-schematic-from-prompt';

export async function getAiSchematic(description: string) {
  if (!description) {
    return { error: 'Prompt cannot be empty.' };
  }
  
  try {
    const result = await generateSchematic({ description });
    return { schematic: result.schematic };
  } catch (error) {
    console.error('AI schematic generation failed:', error);
    return { error: 'Failed to generate schematic. Please try again.' };
  }
}
