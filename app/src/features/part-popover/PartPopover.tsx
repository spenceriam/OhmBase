import { getBoard, getPart } from '@ohmbase/library';
import { partRef } from '@ohmbase/netlist';
import type { ProjectDocument } from '@ohmbase/netlist';
import { buildContext, ledCurrentMa, parseOhms } from '@ohmbase/erc';
import { useTheme } from '../../theme/ThemeProvider';

const LED_SWATCH: Record<string, string> = { red: '#D94F3D', green: '#3E8E5A', yellow: '#E0A23C', blue: '#4178B8' };

function downstreamLed(doc: ProjectDocument, resistorRef: string): { vf: number; ifMax: number } | null {
  const ctx = buildContext(doc.netlist);
  const def = getPart('resistor');
  if (!def) return null;
  for (const pin of def.pins) {
    const reach = ctx.reachable(`${resistorRef}.${pin.id}`);
    for (const node of reach) {
      const part = doc.netlist.parts.find((p) => p.ref === partRef(node));
      const pdef = part ? getPart(part.lib) : null;
      if (pdef?.rules?.includes('needs_series_resistance')) {
        return { vf: pdef.ratings?.vf_typ ?? 2, ifMax: pdef.ratings?.if_max_mA ?? 20 };
      }
    }
  }
  return null;
}

export function PartPopover({
  doc,
  partRef: ref,
  at,
  onSetValue,
  onClose,
}: {
  doc: ProjectDocument;
  partRef: string;
  at: { x: number; y: number };
  onSetValue: (ref: string, value: string) => void;
  onClose: () => void;
}) {
  const t = useTheme();
  const part = doc.netlist.parts.find((p) => p.ref === ref);
  const def = part ? getPart(part.lib) : null;
  if (!part || !def?.values) return null;

  const vcc = getBoard(doc.board)?.operatingVoltage ?? 5;
  const isResistor = def.symbol === 'resistor';
  const led = isResistor ? downstreamLed(doc, ref) : null;

  function consequence(value: string): { text: string; warn: boolean } | null {
    if (!led) return null;
    const ohms = parseOhms(value);
    if (!ohms) return null;
    const mA = ledCurrentMa(vcc, led.vf, ohms);
    const over = mA > led.ifMax;
    return { text: `~${Math.round(mA)} mA ${over ? `— over ${led.ifMax} mA!` : `· under ${led.ifMax} mA`}`, warn: over };
  }

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
      <div
        style={{
          position: 'fixed',
          left: Math.min(at.x, window.innerWidth - 260),
          top: Math.min(at.y, window.innerHeight - 200),
          zIndex: 41,
          width: 240,
          background: t.panel,
          border: `1px solid ${t.panelBorder}`,
          boxShadow: t.shadowBig,
          padding: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span style={{ fontFamily: t.head, fontWeight: 700, fontSize: 14 }}>
            {part.ref} · {def.name}
          </span>
          <span className="ob-mono" style={{ fontSize: 11, color: t.faint }}>
            {part.value}
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {def.values.map((v) => {
            const active = part.value === v;
            const c = consequence(v);
            const swatch = LED_SWATCH[v];
            return (
              <button
                key={v}
                onClick={() => onSetValue(ref, v)}
                title={c ? c.text : undefined}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  border: `1px solid ${active ? t.accent : c?.warn ? t.err : t.panelBorder}`,
                  background: active ? t.accentSoft : t.bg,
                  color: c?.warn ? t.err : t.ink,
                  padding: '6px 9px',
                  fontSize: 12.5,
                  fontFamily: t.mono,
                }}
              >
                {swatch && <span style={{ width: 10, height: 10, background: swatch, display: 'inline-block' }} />}
                {v.replace('ohm', 'Ω')}
              </button>
            );
          })}
        </div>
        {led && (
          <div style={{ marginTop: 10, fontSize: 12, lineHeight: 1.45 }}>
            {(() => {
              const c = consequence(part.value ?? '');
              if (!c) return null;
              return (
                <span style={{ color: c.warn ? t.err : t.inkSoft }}>
                  At {part.value?.replace('ohm', 'Ω')}, the LED draws {c.text}
                </span>
              );
            })()}
          </div>
        )}
      </div>
    </>
  );
}
