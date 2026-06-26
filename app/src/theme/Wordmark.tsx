import { useTheme } from './ThemeProvider';

/** "ΩhmBase" with the leading Ω in accent (BUILD_SPEC §4.6). */
export function Wordmark({ size = 20 }: { size?: number }) {
  const t = useTheme();
  return (
    <span
      style={{
        fontFamily: t.head,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: -0.4,
        color: t.ink,
        display: 'inline-flex',
        alignItems: 'baseline',
        userSelect: 'none',
      }}
    >
      <span style={{ color: t.accent, fontSize: size * 1.06 }}>Ω</span>hmBase
    </span>
  );
}
