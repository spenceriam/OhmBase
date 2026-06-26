// Design tokens — ported from OhmBase Redesign/prototype/proto-theme.jsx (makeTheme/ACCENTS/UI_FONTS).
// All corners 0px elsewhere; these are colors, fonts, shadows. Wire colors live in @ohmbase/router.

export interface Accent {
  name: string;
  accent: string;
  soft: string;
  deep: string;
}

export const ACCENTS = {
  terracotta: { name: 'Terracotta', accent: '#C25E3E', soft: '#F6E3DA', deep: '#9E4A2F' },
  honey: { name: 'Honey amber', accent: '#C98A2B', soft: '#F4E6CC', deep: '#A06B1B' },
  sage: { name: 'Sage', accent: '#5E7D54', soft: '#E6ECE1', deep: '#48613F' },
  teal: { name: 'Warm teal', accent: '#1D6A6A', soft: '#DCEAE6', deep: '#14514F' },
  copper: { name: 'Copper', accent: '#A8652F', soft: '#F0E1CF', deep: '#844C1F' },
} satisfies Record<string, Accent>;

export type AccentKey = keyof typeof ACCENTS;

export interface UiFont {
  name: string;
  head: string;
  body: string;
}

export const UI_FONTS = {
  hanken: { name: 'Hanken Grotesk', head: "'Archivo', sans-serif", body: "'Hanken Grotesk', sans-serif" },
  schibsted: { name: 'Schibsted', head: "'Schibsted Grotesk', sans-serif", body: "'Schibsted Grotesk', sans-serif" },
  source: { name: 'Source Sans', head: "'Source Sans 3', sans-serif", body: "'Source Sans 3', sans-serif" },
  publicsans: { name: 'Public Sans', head: "'Public Sans', sans-serif", body: "'Public Sans', sans-serif" },
  atkinson: { name: 'Atkinson', head: "'Atkinson Hyperlegible Next', sans-serif", body: "'Atkinson Hyperlegible Next', sans-serif" },
} satisfies Record<string, UiFont>;

export type FontKey = keyof typeof UI_FONTS;

export interface Theme {
  bg: string;
  panel: string;
  panelBorder: string;
  canvas: string;
  ink: string;
  inkSoft: string;
  faint: string;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  accentInk: string;
  ok: string;
  okSoft: string;
  warn: string;
  err: string;
  errSoft: string;
  head: string;
  body: string;
  mono: string;
  shadow: string;
  shadowBig: string;
}

export function makeTheme(accentKey: AccentKey = 'terracotta', fontKey: FontKey = 'hanken'): Theme {
  const a = ACCENTS[accentKey] ?? ACCENTS.terracotta;
  const f = UI_FONTS[fontKey] ?? UI_FONTS.hanken;
  return {
    bg: '#FAF6EE',
    panel: '#FFFFFF',
    panelBorder: '#E5DCC9',
    canvas: '#FDFBF5',
    ink: '#3B3630',
    inkSoft: '#8A8174',
    faint: '#B5AC9C',
    accent: a.accent,
    accentSoft: a.soft,
    accentDeep: a.deep,
    accentInk: '#FFFFFF',
    ok: '#3E8E5A',
    okSoft: '#E2F0E5',
    warn: '#B0762B',
    err: '#9E3325',
    errSoft: '#FBEAE7',
    head: f.head,
    body: f.body,
    mono: "'IBM Plex Mono', monospace",
    shadow: '0 2px 10px rgba(80,60,30,0.10)',
    shadowBig: '0 14px 40px rgba(70,50,20,0.16)',
  };
}

/** Mirror a Theme onto :root as `--ob-*` CSS custom properties. */
export function themeToCssVars(theme: Theme): Record<string, string> {
  const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(theme)) out[`--ob-${kebab(k)}`] = v;
  return out;
}
