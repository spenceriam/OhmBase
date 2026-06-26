// Auto-derive a project name from the description (BUILD_SPEC §7): strip stopwords, Title Case,
// first ~4 meaningful words. The user can always override.
const STOPWORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'for', 'with', 'and', 'that', 'this', 'my', 'your', 'it', 'its',
  'on', 'in', 'at', 'while', 'when', 'is', 'are', 'be', 'using', 'use', 'add', 'make', 'build',
  'create', 'i', 'want', 'need', 'so', 'as', 'into', 'from', 'by',
]);

export function deriveProjectName(description: string): string {
  const words = description
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !STOPWORDS.has(w));
  const picked = words.slice(0, 4);
  if (picked.length === 0) return '';
  return picked.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
