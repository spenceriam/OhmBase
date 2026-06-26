import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { useTheme } from '../theme/ThemeProvider';

type Variant = 'primary' | 'ghost' | 'dark' | 'outline';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

export function Button({ variant = 'primary', children, style, disabled, ...rest }: ButtonProps) {
  const t = useTheme();

  const base = {
    fontFamily: t.head,
    fontWeight: 700,
    fontSize: 14,
    letterSpacing: 0.2,
    padding: '10px 18px',
    border: '1px solid transparent',
    borderRadius: 0,
    transition: 'opacity 0.15s, background 0.15s',
    opacity: disabled ? 0.5 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
  } as const;

  const variants: Record<Variant, CSSProperties> = {
    primary: { background: t.accent, color: t.accentInk },
    dark: { background: t.ink, color: '#FAF6EE' },
    ghost: { background: 'transparent', color: t.ink },
    outline: { background: t.panel, color: t.ink, borderColor: t.panelBorder },
  };

  return (
    <button style={{ ...base, ...variants[variant], ...style }} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}
