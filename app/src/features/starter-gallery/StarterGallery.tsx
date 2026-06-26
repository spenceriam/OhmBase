import { routeNetlist } from '@ohmbase/router';
import type { ProjectDocument } from '@ohmbase/netlist';
import { useTheme } from '../../theme/ThemeProvider';
import { Icon } from '../../theme/icons';
import { CircuitCanvas } from '../canvas/CircuitCanvas';
import { STARTERS, cloneStarter } from './starters';

// BUILD_SPEC §7 — modal of pre-wired starter projects, each with a mini canvas render.
export function StarterGallery({ onClose, onPick }: { onClose: () => void; onPick: (doc: ProjectDocument) => void }) {
  const t = useTheme();
  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(40,30,15,0.35)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 50, padding: '6vh 16px' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: 720, maxWidth: '100%', maxHeight: '86vh', overflowY: 'auto', background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: `1px solid ${t.panelBorder}` }}>
          <span style={{ fontFamily: t.head, fontWeight: 800, fontSize: 17 }}>Starter gallery</span>
          <button onClick={onClose} style={{ border: 'none', background: 'transparent', color: t.inkSoft, padding: 4 }} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, padding: 18 }}>
          {STARTERS.map((s) => {
            const route = routeNetlist(s.template.netlist, s.template.layout).find((v) => v.recommended) ?? null;
            return (
              <button
                key={s.name}
                onClick={() => onPick(cloneStarter(s))}
                style={{ textAlign: 'left', background: t.bg, border: `1px solid ${t.panelBorder}`, padding: 0, cursor: 'pointer' }}
              >
                <div className="ob-dotgrid" style={{ height: 150, borderBottom: `1px solid ${t.panelBorder}`, overflow: 'hidden' }}>
                  <CircuitCanvas doc={s.template} mode="wiring" route={route} showPinLabels={false} />
                </div>
                <div style={{ padding: '10px 12px' }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                  <div style={{ color: t.inkSoft, fontSize: 12.5, marginTop: 2 }}>{s.summary}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
