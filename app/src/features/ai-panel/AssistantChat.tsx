import type { ReactNode } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { Icon } from '../../theme/icons';

export interface Msg {
  id?: number;
  role: 'user' | 'system' | 'assistant';
  text: string;
}

/** The assistant conversation + input. Shared by the docked panel and the floating bubble popover. */
export function AssistantChat({
  messages,
  input,
  setInput,
  onSend,
  busy,
  emptyState,
}: {
  messages: Msg[];
  input: string;
  setInput: (s: string) => void;
  onSend: () => void;
  busy: boolean;
  emptyState?: ReactNode;
}) {
  const t = useTheme();
  return (
    <>
      <div style={{ flex: 1, padding: 14, overflowY: 'auto' }}>
        {messages.length === 0 && emptyState}
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 10, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div
              style={{
                maxWidth: '88%',
                fontSize: 12.5,
                lineHeight: 1.45,
                padding: '8px 11px',
                background: m.role === 'user' ? t.accent : m.role === 'system' ? 'transparent' : t.bg,
                color: m.role === 'user' ? t.accentInk : m.role === 'system' ? t.inkSoft : t.ink,
                border: m.role === 'assistant' ? `1px solid ${t.panelBorder}` : 'none',
                fontFamily: m.role === 'system' ? t.mono : t.body,
              }}
            >
              {m.role === 'system' ? `· ${m.text}` : m.text}
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: 12, borderTop: `1px solid ${t.panelBorder}`, display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          disabled={busy}
          placeholder={busy ? 'Working…' : 'Ask or describe…'}
          style={{ flex: 1, border: `1px solid ${t.panelBorder}`, padding: '8px 10px', fontSize: 13, outline: 'none', background: t.bg, color: t.ink }}
        />
        <button onClick={onSend} disabled={busy} style={{ border: `1px solid ${t.accent}`, background: t.accent, color: t.accentInk, padding: '0 12px', opacity: busy ? 0.6 : 1 }}>
          <Icon name="send" size={16} />
        </button>
      </div>
    </>
  );
}
