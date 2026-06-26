// Heuristic detection of vision-capable models (BUILD_SPEC: only offer models that can SEE the
// rendered circuit). OpenAI-compatible /models rarely reports capabilities, so we pattern-match id
// names, and the Settings UI lets the user manually mark a model as vision-capable.
const VISION_PATTERNS: RegExp[] = [
  /gpt-4o/i,
  /gpt-4\.1/i,
  /gpt-4-turbo/i,
  /gpt-4-vision/i,
  /\bo[134]\b/i,
  /llava/i,
  /qwen.*vl/i,
  /pixtral/i,
  /internvl/i,
  /llama.*(vision|3\.2)/i,
  /gemini/i,
  /molmo/i,
  /minicpm.*v/i,
  /cogvlm/i,
  /phi-3.*vision/i,
  /-vl\b/i,
  /vision/i,
];

export function isVisionCapable(modelId: string): boolean {
  return VISION_PATTERNS.some((re) => re.test(modelId));
}
