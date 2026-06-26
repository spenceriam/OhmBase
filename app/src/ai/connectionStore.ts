import { create } from 'zustand';
import { listModels } from './openaiClient';
import { isVisionCapable } from './visionCapable';

export type Persona = 'concise' | 'plain' | 'technical' | 'teacher';
export type AiMode = 'docked' | 'floating';

const STORAGE_KEY = 'ohmbase_ai_connection_v1';

interface Persisted {
  endpoint: string;
  apiKey: string;
  model: string;
  persona: Persona;
  aiMode: AiMode;
  compileEndpoint: string;
  visionOverride: string[];
}

const DEFAULTS: Persisted = { endpoint: '', apiKey: '', model: '', persona: 'plain', aiMode: 'docked', compileEndpoint: '', visionOverride: [] };

function load(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Persisted>) };
  } catch {
    /* ignore */
  }
  return { ...DEFAULTS };
}

type ConnState = Persisted & {
  models: string[];
  visionModels: string[];
  status: 'idle' | 'validating' | 'ok' | 'error';
  statusMessage: string;
  setField: (k: 'endpoint' | 'apiKey' | 'model' | 'compileEndpoint', v: string) => void;
  setPersona: (p: Persona) => void;
  setAiMode: (m: AiMode) => void;
  markVision: (id: string) => void;
  validate: () => Promise<void>;
  isConfigured: () => boolean;
};

export const useConnection = create<ConnState>((set, get) => {
  const persist = () => {
    const s = get();
    const data: Persisted = {
      endpoint: s.endpoint,
      apiKey: s.apiKey,
      model: s.model,
      persona: s.persona,
      aiMode: s.aiMode,
      compileEndpoint: s.compileEndpoint,
      visionOverride: s.visionOverride,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  };

  return {
    ...load(),
    models: [],
    visionModels: [],
    status: 'idle',
    statusMessage: '',

    setField: (k, v) => {
      set({ [k]: v } as Partial<ConnState>);
      persist();
    },
    setPersona: (persona) => {
      set({ persona });
      persist();
    },
    setAiMode: (aiMode) => {
      set({ aiMode });
      persist();
    },
    markVision: (id) => {
      const visionOverride = [...new Set([...get().visionOverride, id])];
      const visionModels = [...new Set([...get().visionModels, id])].sort();
      set({ visionOverride, visionModels });
      persist();
    },
    isConfigured: () => {
      const s = get();
      return s.endpoint.trim().length > 0 && s.model.trim().length > 0;
    },

    validate: async () => {
      const { endpoint, apiKey, visionOverride } = get();
      if (!endpoint.trim()) {
        set({ status: 'error', statusMessage: 'Enter an endpoint URL (including /v1).' });
        return;
      }
      set({ status: 'validating', statusMessage: 'Validating…' });
      try {
        const all = await listModels(endpoint, apiKey);
        const vision = all.filter((id) => isVisionCapable(id) || visionOverride.includes(id)).sort();
        set({
          models: all,
          visionModels: vision,
          status: 'ok',
          statusMessage: `${all.length} models · ${vision.length} vision-capable`,
        });
        if (!get().model && vision[0]) set({ model: vision[0] });
        persist();
      } catch (e) {
        set({ status: 'error', statusMessage: e instanceof Error ? e.message : 'Could not reach endpoint' });
      }
    },
  };
});
