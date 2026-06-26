import { useState } from 'react';
import { useThemeControls } from '../../theme/ThemeProvider';
import { ACCENTS, UI_FONTS } from '../../theme/tokens';
import type { AccentKey, FontKey } from '../../theme/tokens';
import { Icon } from '../../theme/icons';
import { useConnection } from '../../ai/connectionStore';
import type { Persona } from '../../ai/connectionStore';

const PERSONAS: Array<{ key: Persona; label: string }> = [
  { key: 'concise', label: 'Concise' },
  { key: 'plain', label: 'Plain English' },
  { key: 'technical', label: 'Technical' },
  { key: 'teacher', label: 'Teacher' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { theme: t } = useThemeControls();
  return (
    <div style={{ marginBottom: 22 }}>
      <div className="ob-mono" style={{ fontSize: 11, letterSpacing: 0.8, color: t.inkSoft, marginBottom: 10 }}>
        {title}
      </div>
      {children}
    </div>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const { theme: t, accent, font, setAccent, setFont } = useThemeControls();
  const conn = useConnection();
  const [showKey, setShowKey] = useState(false);

  const field = {
    width: '100%',
    border: `1px solid ${t.panelBorder}`,
    padding: '8px 10px',
    fontSize: 13,
    outline: 'none',
    background: t.bg,
    color: t.ink,
    fontFamily: t.mono,
  } as const;

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(40,30,15,0.35)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 50, padding: '6vh 16px' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: 520, maxHeight: '88vh', overflowY: 'auto', background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: `1px solid ${t.panelBorder}` }}>
          <span style={{ fontFamily: t.head, fontWeight: 800, fontSize: 17 }}>Settings</span>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', color: t.inkSoft, padding: 4 }} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>

        <div style={{ padding: 18 }}>
          <Section title="APPEARANCE">
            <div style={{ fontSize: 13, marginBottom: 6 }}>Accent color</div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setAccent(k)}
                  title={ACCENTS[k].name}
                  style={{ width: 28, height: 28, background: ACCENTS[k].accent, border: accent === k ? `2.5px solid ${t.ink}` : `1px solid ${t.panelBorder}` }}
                />
              ))}
            </div>
            <div style={{ fontSize: 13, marginBottom: 6 }}>UI font</div>
            <select value={font} onChange={(e) => setFont(e.target.value as FontKey)} style={{ ...field, fontFamily: t.body }}>
              {(Object.keys(UI_FONTS) as FontKey[]).map((k) => (
                <option key={k} value={k}>
                  {UI_FONTS[k].name}
                </option>
              ))}
            </select>
          </Section>

          <Section title="AI CONNECTION (OPENAI-COMPATIBLE)">
            <div style={{ fontSize: 13, marginBottom: 6 }}>Endpoint base URL (include /v1)</div>
            <input
              value={conn.endpoint}
              onChange={(e) => conn.setField('endpoint', e.target.value)}
              placeholder="https://api.your-provider.com/v1"
              style={{ ...field, marginBottom: 12 }}
            />
            <div style={{ fontSize: 13, marginBottom: 6 }}>API key</div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                value={conn.apiKey}
                onChange={(e) => conn.setField('apiKey', e.target.value)}
                type={showKey ? 'text' : 'password'}
                placeholder="sk-…"
                style={{ ...field, flex: 1 }}
              />
              <button onClick={() => setShowKey((s) => !s)} style={{ border: `1px solid ${t.panelBorder}`, background: t.bg, padding: '0 10px', fontSize: 12, color: t.inkSoft }}>
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <button
                onClick={() => void conn.validate()}
                disabled={conn.status === 'validating'}
                style={{ border: `1px solid ${t.accent}`, background: t.accent, color: t.accentInk, padding: '8px 14px', fontSize: 13, fontWeight: 700, opacity: conn.status === 'validating' ? 0.6 : 1 }}
              >
                {conn.status === 'validating' ? 'Validating…' : 'Validate & list models'}
              </button>
              {conn.statusMessage && (
                <span style={{ fontSize: 12, color: conn.status === 'error' ? t.err : conn.status === 'ok' ? t.ok : t.inkSoft }}>
                  {conn.statusMessage}
                </span>
              )}
            </div>

            {conn.visionModels.length > 0 && (
              <>
                <div style={{ fontSize: 13, marginBottom: 6 }}>Model (vision-capable only)</div>
                <select value={conn.model} onChange={(e) => conn.setField('model', e.target.value)} style={{ ...field, marginBottom: 8 }}>
                  <option value="">Select a model…</option>
                  {conn.visionModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </>
            )}

            {conn.status === 'ok' && conn.visionModels.length === 0 && conn.models.length > 0 && (
              <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.5 }}>
                No models were detected as vision-capable. The model must be able to see the rendered
                circuit. Pick one and mark it vision-capable if you know it supports images:
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <select value={conn.model} onChange={(e) => conn.setField('model', e.target.value)} style={{ ...field, flex: 1 }}>
                    <option value="">Select a model…</option>
                    {conn.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => conn.model && conn.markVision(conn.model)}
                    disabled={!conn.model}
                    style={{ border: `1px solid ${t.panelBorder}`, background: t.bg, padding: '0 10px', fontSize: 12 }}
                  >
                    Mark vision
                  </button>
                </div>
              </div>
            )}
            <div style={{ fontSize: 11.5, color: t.faint, marginTop: 10, lineHeight: 1.5 }}>
              Your key is stored only in this browser and sent only to the endpoint you choose. With
              no connection, OhmBase uses a built-in scripted model so you can try the flow.
            </div>
          </Section>

          <Section title="ASSISTANT">
            <div style={{ fontSize: 13, marginBottom: 6 }}>Writing style</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {PERSONAS.map((p) => (
                <button
                  key={p.key}
                  onClick={() => conn.setPersona(p.key)}
                  style={{
                    border: `1px solid ${conn.persona === p.key ? t.accent : t.panelBorder}`,
                    background: conn.persona === p.key ? t.accentSoft : t.bg,
                    color: t.ink,
                    padding: '7px 12px',
                    fontSize: 13,
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 13, marginBottom: 6 }}>Panel mode</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {([{ key: 'docked', label: 'Docked' }, { key: 'floating', label: 'Floating bubble' }] as const).map((m) => (
                <button
                  key={m.key}
                  onClick={() => conn.setAiMode(m.key)}
                  style={{
                    border: `1px solid ${conn.aiMode === m.key ? t.accent : t.panelBorder}`,
                    background: conn.aiMode === m.key ? t.accentSoft : t.bg,
                    color: t.ink,
                    padding: '7px 12px',
                    fontSize: 13,
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </Section>

          <Section title="CANVAS">
            <div style={{ fontSize: 12.5, color: t.inkSoft }}>
              Wire colors are standard and always on — red = power, black = ground, amber/blue =
              signal, violet = tone.
            </div>
          </Section>

          <Section title="SIMULATION">
            <div style={{ fontSize: 13, marginBottom: 6 }}>Compile service endpoint</div>
            <input
              value={conn.compileEndpoint}
              onChange={(e) => conn.setField('compileEndpoint', e.target.value)}
              placeholder="https://your-arduino-cli-build-server/compile"
              style={field}
            />
            <div style={{ fontSize: 11.5, color: t.faint, marginTop: 10, lineHeight: 1.5 }}>
              With an endpoint, <b>Simulate</b> runs your <b>actual compiled firmware</b> on an
              emulated ATmega328P (AVR8js) — behavior matches real hardware. Without one, OhmBase
              uses an <b>approximate</b> model (clearly labeled). The endpoint receives{' '}
              <span className="ob-mono">{'{ sketch, fqbn }'}</span> and returns{' '}
              <span className="ob-mono">{'{ hex }'}</span> — point it at a self-hosted arduino-cli
              build server or a hosted compile API.
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
