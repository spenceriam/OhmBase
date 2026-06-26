import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { makeTheme, themeToCssVars } from './tokens';
import type { AccentKey, FontKey, Theme } from './tokens';

interface ThemeControls {
  theme: Theme;
  accent: AccentKey;
  font: FontKey;
  setAccent: (a: AccentKey) => void;
  setFont: (f: FontKey) => void;
}

const ThemeContext = createContext<ThemeControls | null>(null);

function applyCssVars(theme: Theme): void {
  const root = document.documentElement;
  const vars = themeToCssVars(theme);
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Settings persistence (accent/font) is wired in M7; defaults for now.
  const [accent, setAccent] = useState<AccentKey>('terracotta');
  const [font, setFont] = useState<FontKey>('hanken');

  const theme = useMemo(() => makeTheme(accent, font), [accent, font]);
  useEffect(() => applyCssVars(theme), [theme]);

  const value = useMemo<ThemeControls>(
    () => ({ theme, accent, font, setAccent, setFont }),
    [theme, accent, font],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeControls(): ThemeControls {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeControls must be used within <ThemeProvider>');
  return ctx;
}

export function useTheme(): Theme {
  return useThemeControls().theme;
}
