/**
 * Minimal provider abstraction for JSON-producing LLM calls.
 * Used by the gauntlet harness and (optionally) the app's server action.
 *
 * Providers:
 *  - gemini : Google Generative Language REST API (GEMINI_API_KEY)
 *  - nexus  : OpenAI-compatible (Fireworks) endpoint (NEXUS_API_KEY / NEXUS_BASE_URL)
 *  - ollama : Ollama Cloud (OLLAMA_API_KEY / OLLAMA_BASE_URL)
 */

export type LlmProvider = 'gemini' | 'nexus' | 'ollama';

export interface LlmCallOptions {
  provider: LlmProvider;
  model?: string;
  apiKey?: string;
  baseUrl?: string;
  system?: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
}

export interface LlmCallResult {
  text: string;
  provider: LlmProvider;
  model: string;
  raw: unknown;
}

export class LlmConfigError extends Error {}

export function resolveProviderConfig(opts: LlmCallOptions): {
  provider: LlmProvider;
  model: string;
  apiKey: string;
  baseUrl: string;
} {
  const provider = opts.provider;
  if (provider === 'gemini') {
    const apiKey = opts.apiKey ?? process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? '';
    if (!apiKey) throw new LlmConfigError('Missing GEMINI_API_KEY for gemini provider.');
    return {
      provider,
      model: opts.model ?? process.env.GEMINI_MODEL ?? 'gemini-2.5-flash',
      apiKey,
      baseUrl: opts.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta',
    };
  }
  if (provider === 'nexus') {
    const apiKey = opts.apiKey ?? process.env.NEXUS_API_KEY ?? process.env.FIREWORKS_API_KEY ?? '';
    if (!apiKey) throw new LlmConfigError('Missing NEXUS_API_KEY for nexus provider.');
    return {
      provider,
      model: opts.model ?? process.env.NEXUS_MODEL ?? 'auto',
      apiKey,
      baseUrl: opts.baseUrl ?? process.env.NEXUS_BASE_URL ?? 'https://api.fireworks.ai/inference/v1',
    };
  }
  // ollama (Ollama Cloud native API: <base>/api/chat)
  const apiKey = opts.apiKey ?? process.env.OLLAMA_API_KEY ?? '';
  if (!apiKey) throw new LlmConfigError('Missing OLLAMA_API_KEY for ollama provider.');
  const rawBase = (opts.baseUrl ?? process.env.OLLAMA_BASE_URL ?? 'https://ollama.com/api').replace(/\/$/, '');
  const baseUrl = /\/api$/.test(rawBase) ? rawBase : `${rawBase}/api`;
  return {
    provider,
    model: opts.model ?? process.env.OLLAMA_MODEL ?? 'deepseek-v4.1-flash:1214',
    apiKey,
    baseUrl,
  };
}

export async function callJsonLlm(opts: LlmCallOptions): Promise<LlmCallResult> {
  const cfg = resolveProviderConfig(opts);
  const system =
    opts.system ??
    'You are a precise assistant. Respond with a single valid JSON object and nothing else.';

  if (cfg.provider === 'gemini') {
    const url = `${cfg.baseUrl}/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: opts.prompt }] }],
        generationConfig: {
          temperature: opts.temperature ?? 0,
          maxOutputTokens: opts.maxTokens ?? 4096,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini request failed (${res.status}): ${await res.text()}`);
    }
    const data = (await res.json()) as any;
    const text =
      data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? '').join('') ?? '';
    return { text, provider: cfg.provider, model: cfg.model, raw: data };
  }

  if (cfg.provider === 'ollama') {
    // Ollama Cloud native API: POST https://ollama.com/api/chat
    const url = `${cfg.baseUrl.replace(/\/$/, '')}/chat`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        stream: false,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: opts.prompt },
        ],
        options: { temperature: opts.temperature ?? 0 },
      }),
    });
    if (!res.ok) {
      throw new Error(`ollama request failed (${res.status}): ${await res.text()}`);
    }
    const data = (await res.json()) as any;
    const text: string = data?.message?.content ?? '';
    return { text, provider: cfg.provider, model: cfg.model, raw: data };
  }

  // OpenAI-compatible chat completions (nexus)
  const url = `${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      temperature: opts.temperature ?? 0,
      max_tokens: opts.maxTokens ?? 4096,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: opts.prompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`${cfg.provider} request failed (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as any;
  const text: string = data?.choices?.[0]?.message?.content ?? '';
  return { text, provider: cfg.provider, model: cfg.model, raw: data };
}

/** Extract the first JSON object from an LLM response (handles code fences / prose). */
export function extractJsonObject(text: string): any {
  if (!text) throw new Error('Empty model response.');
  let cleaned = text.trim();
  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
  if (fenceMatch) cleaned = fenceMatch[1].trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error('Model response did not contain valid JSON.');
  }
}
