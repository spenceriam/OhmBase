import { useEffect } from 'react';
import { useTheme } from '../../theme/ThemeProvider';

export interface MenuItem {
  label: string;
  danger?: boolean;
  onClick: () => void;
}

/** A tiny right-click menu anchored at client coords. Closes on outside pointer-down, Esc, or blur. */
export function ContextMenu({ at, items, onClose }: { at: { x: number; y: number }; items: MenuItem[]; onClose: () => void }) {
  const t = useTheme();

  useEffect(() => {
    const close = () => onClose();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', close);
    window.addEventListener('blur', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('blur', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      style={{ position: 'fixed', left: at.x, top: at.y, zIndex: 60, background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig, minWidth: 156, padding: 4 }}
    >
      {items.map((it, i) => (
        <button
          key={i}
          onClick={() => {
            it.onClick();
            onClose();
          }}
          style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', fontSize: 13, border: 'none', background: 'transparent', color: it.danger ? t.err : t.ink, cursor: 'pointer' }}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
