// OpenAI-compatible client. Calls the user-supplied endpoint directly from the browser, so the
// key is only ever sent to the endpoint the user chose (localhost/self-hosted supported).
import { NETLIST_DIFF_SCHEMA } from './schema';

export type ChatContent = string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: ChatContent;
}

function joinUrl(base: string, path: string): string {
  return `${base.trim().replace(/\/+$/, '')}${path}`;
}

function authHeaders(key: string): Record<string, string> {
  return key ? { Authorization: `Bearer ${key}` } : {};
}

interface ModelsResponse {
  data?: Array<{ id?: string; name?: string }>;
  models?: Array<{ id?: string; name?: string }>;
}

/** GET {endpoint}/models — doubles as key validation (200 = valid) and discovery. */
export async function listModels(endpoint: string, key: string): Promise<string[]> {
  const res = await fetch(joinUrl(endpoint, '/models'), { headers: authHeaders(key) });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`);
  const data = (await res.json()) as ModelsResponse;
  const rows = data.data ?? data.models ?? [];
  return rows.map((m) => m.id ?? m.name).filter((x): x is string => !!x);
}

interface ChatResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

/** POST {endpoint}/chat/completions with strict JSON-schema structured output. */
export async function chatJson(
  endpoint: string,
  key: string,
  model: string,
  messages: ChatMessage[],
): Promise<unknown> {
  const res = await fetch(joinUrl(endpoint, '/chat/completions'), {
    method: 'POST',
    headers: { ...authHeaders(key), 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0,
      response_format: { type: 'json_schema', json_schema: NETLIST_DIFF_SCHEMA },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => '')).slice(0, 300)}`);
  const data = (await res.json()) as ChatResponse;
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== 'string') throw new Error('Model returned no content');
  return JSON.parse(content);
}
