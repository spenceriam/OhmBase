import { useState } from 'react';
import type { ReactNode } from 'react';
import { codeToString } from '@ohmbase/codegen';
import type { CodeModel } from '@ohmbase/codegen';
import { useTheme } from '../../theme/ThemeProvider';
import { Icon } from '../../theme/icons';

const KEYWORDS = new Set(['const', 'void', 'if', 'else', 'return', 'true', 'false']);
const TYPES = new Set(['int', 'long', 'float', 'double', 'char', 'bool', 'byte', 'unsigned']);
const FUNCS = new Set([
  'pinMode', 'digitalWrite', 'digitalRead', 'analogRead', 'analogWrite', 'delay', 'delayMicroseconds',
  'tone', 'noTone', 'map', 'Serial', 'begin', 'print', 'println', 'setup', 'loop', 'millis',
]);
const CONSTS = new Set(['HIGH', 'LOW', 'OUTPUT', 'INPUT', 'INPUT_PULLUP', 'INPUT_PULLDOWN']);

const COLORS = {
  comment: '#A39A89',
  keyword: '#9E3325',
  type: '#1D6A6A',
  func: '#8A5A1B',
  konst: '#5E7D54',
  number: '#B0762B',
  plain: '#3B3630',
};

function colorLine(text: string): ReactNode {
  if (/^\s*\/\//.test(text)) return <span style={{ color: COLORS.comment, fontStyle: 'italic' }}>{text}</span>;
  const tokens = text.match(/[A-Za-z_][A-Za-z0-9_]*|\d+|\s+|[^\s\w]/g) ?? [];
  return tokens.map((tok, i) => {
    let color = COLORS.plain;
    if (/^\d+$/.test(tok)) color = COLORS.number;
    else if (KEYWORDS.has(tok)) color = COLORS.keyword;
    else if (TYPES.has(tok)) color = COLORS.type;
    else if (CONSTS.has(tok)) color = COLORS.konst;
    else if (FUNCS.has(tok)) color = COLORS.func;
    return (
      <span key={i} style={{ color }}>
        {tok}
      </span>
    );
  });
}

export function CodePanel({
  model,
  highlightNet,
  onHoverNet,
}: {
  model: CodeModel;
  highlightNet: string | null;
  onHoverNet: (net: string | null) => void;
}) {
  const t = useTheme();
  const [copied, setCopied] = useState<number | 'all' | null>(null);

  function copy(text: string, key: number | 'all') {
    void navigator.clipboard.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: t.panel }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: `1px solid ${t.panelBorder}`,
        }}
      >
        <span style={{ fontFamily: t.head, fontWeight: 700, fontSize: 14 }}>
          Code{' '}
          <span className="ob-mono" style={{ color: t.ok, fontSize: 11, fontWeight: 400 }}>
            matches circuit ✓
          </span>
        </span>
        <button
          onClick={() => copy(codeToString(model), 'all')}
          style={{ display: 'inline-flex', gap: 6, alignItems: 'center', border: `1px solid ${t.panelBorder}`, background: t.bg, padding: '5px 10px', fontSize: 12, color: t.ink }}
        >
          <Icon name={copied === 'all' ? 'check' : 'copy'} size={14} /> {copied === 'all' ? 'Copied' : 'Copy all'}
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', fontFamily: t.mono, fontSize: 12.5, lineHeight: '20px' }}>
        {model.lines.map((line, i) => {
          const active = !!line.netId && line.netId === highlightNet;
          return (
            <div
              key={i}
              onMouseEnter={() => onHoverNet(line.netId ?? null)}
              onMouseLeave={() => onHoverNet(null)}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                background: active ? t.okSoft : 'transparent',
                position: 'relative',
              }}
            >
              <span
                className="ob-mono"
                style={{ width: 34, flex: '0 0 auto', textAlign: 'right', paddingRight: 12, color: t.faint, userSelect: 'none' }}
              >
                {i + 1}
              </span>
              <code style={{ whiteSpace: 'pre', flex: 1 }}>{colorLine(line.text) || ' '}</code>
              {line.text.trim() !== '' && (
                <button
                  onClick={() => copy(line.text.trim(), i)}
                  title="Copy line"
                  style={{ position: 'absolute', right: 6, top: 1, border: 'none', background: 'transparent', color: copied === i ? t.ok : t.faint, padding: 2 }}
                >
                  <Icon name={copied === i ? 'check' : 'copy'} size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
