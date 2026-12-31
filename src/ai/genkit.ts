import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// The Gemini plugin is only required when the app is configured to use the
// Gemini provider. When OHMBASE_LLM_PROVIDER is set to nexus/ollama the
// provider abstraction in src/lib/ai/llm.ts is used instead, so the app can
// boot without a GEMINI_API_KEY.
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);

export const ai = genkit({
  plugins: hasGeminiKey ? [googleAI()] : [],
  model: `googleai/${process.env.GEMINI_MODEL || 'gemini-1.5-flash'}`,
});
