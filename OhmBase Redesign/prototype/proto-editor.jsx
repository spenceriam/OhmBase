// proto-editor.jsx — top bar, library, canvas area (iteration strip, popovers, sim overlays)
// Depends on proto-theme.jsx, proto-circuit.jsx

/* ---------- top bar ---------- */
function TopBar({ t, projectName, onRename, view, onView, sim, onSim, onCode, onHistory, onSettings, onHome, codeOpen, historyOpen, phase, onUndo, canUndo }) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(projectName);
  React.useEffect(() => { setDraft(projectName); }, [projectName]);
  const commit = () => { setEditing(false); const n = draft.trim(); if (n) onRename(n); else setDraft(projectName); };
  const ghostBtn = (active) => ({
    height: 34, padding: '0 12px', display: 'inline-flex', alignItems: 'center', gap: 7,
    background: active ? t.accentSoft : 'transparent', color: active ? t.ink : t.inkSoft,
    border: `1px solid ${active ? t.accentSoft : 'transparent'}`, fontFamily: t.body, fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
  });
  return (
    <div style={{ height: 54, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', background: t.panel, borderBottom: `1px solid ${t.panelBorder}`, flexShrink: 0, fontFamily: t.body }}>
      <span onClick={onHome} style={{ cursor: 'pointer', display: 'inline-flex' }}><Wordmark t={t} size={19}></Wordmark></span>
      <div style={{ width: 1, height: 22, background: t.panelBorder }}></div>
      {editing ? (
        <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setDraft(projectName); setEditing(false); } }}
          style={{ fontFamily: t.body, fontSize: 13, fontWeight: 600, color: t.ink, border: `1px solid ${t.accent}`, outline: 'none', padding: '4px 8px', background: t.panel, minWidth: 140 }}></input>
      ) : (
        <span onClick={() => setEditing(true)} title="Click to rename" className="ob-rename"
          style={{ fontSize: 13, fontWeight: 600, color: t.ink, cursor: 'text', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 6px' }}>
          {projectName}<span className="ob-rename-ic" style={{ color: t.faint, display: 'inline-flex' }}><svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16 L4 13 L13 4 L16 7 L7 16 Z M11 6 L14 9"></path></svg></span>
        </span>
      )}
      <span style={{ fontSize: 10.5, color: t.faint, fontWeight: 600 }}>saved</span>
      <div style={{ flex: 1 }}></div>
      <button onClick={canUndo ? onUndo : undefined} style={{ ...ghostBtn(false), opacity: canUndo ? 1 : 0.35, cursor: canUndo ? 'pointer' : 'default' }} title={canUndo ? 'Undo last change' : 'Nothing to undo'}><PIcon name="undo" size={15}></PIcon></button>
      <div style={{ display: 'flex', border: `1px solid ${t.panelBorder}` }}>
        {[['wiring', 'Wiring'], ['schematic', 'Schematic']].map(([v, l]) => (
          <div key={v} onClick={() => onView(v)} style={{ padding: '7px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', background: view === v ? t.accentSoft : 'transparent', color: view === v ? t.ink : t.inkSoft }}>{l}</div>
        ))}
      </div>
      <button onClick={onCode} style={ghostBtn(codeOpen)}><PIcon name="code" size={15}></PIcon>Code</button>
      <button onClick={onHistory} style={ghostBtn(historyOpen)}><PIcon name="clock" size={15}></PIcon>History</button>
      <button onClick={onSim} disabled={phase !== 'built'} style={{
        height: 36, padding: '0 16px', display: 'inline-flex', alignItems: 'center', gap: 8,
        background: phase !== 'built' ? t.panelBorder : sim ? '#2F4A38' : t.accent, color: '#fff', border: 'none',
        fontFamily: t.body, fontSize: 13, fontWeight: 800, cursor: phase !== 'built' ? 'default' : 'pointer',
      }}>
        <PIcon name={sim ? 'stop' : 'play'} size={14}></PIcon>{sim ? 'Stop' : 'Simulate'}
      </button>
      <button onClick={onSettings} style={ghostBtn(false)} title="Settings"><PIcon name="gear" size={16}></PIcon></button>
    </div>
  );
}

/* ---------- library ---------- */
const PROTO_LIB = [
  ['BOARDS', [['Arduino Uno R3', 'ATmega328P', 'uno'], ['Arduino Nano', 'ATmega328P', 'nano'], ['ESP32 DevKit', 'WROOM-32', 'esp32']]],
  ['OUTPUT', [['LED 5 mm', 'red · green · blue', 'led_5mm'], ['RGB LED', 'common cathode', 'rgb_led'], ['Piezo buzzer', 'passive', 'buzzer'], ['SG90 servo', '180°', 'servo'], ['16×2 LCD', 'HD44780', 'lcd']]],
  ['INPUT', [['Push button', 'tactile 6 mm', 'button'], ['Potentiometer', '10 kΩ', 'pot'], ['HC-SR04', 'ultrasonic', 'hcsr04']]],
  ['SENSORS', [['LDR', 'photoresistor', 'ldr'], ['TMP36', 'temperature', 'tmp36'], ['DHT11', 'temp + humidity', 'dht11']]],
  ['PASSIVES', [['Resistor', '220 Ω – 1 MΩ', 'resistor'], ['Capacitor', '0.1 µF – 470 µF', 'cap']]],
];
function LibraryPanelProto({ t, collapsed, onToggle }) {
  const [q, setQ] = React.useState('');
  const ql = q.trim().toLowerCase();
  const filtered = PROTO_LIB.map(([cat, parts]) => [cat, parts.filter(([n, sub]) => !ql || n.toLowerCase().includes(ql) || sub.toLowerCase().includes(ql))]).filter(([, parts]) => parts.length);
  if (collapsed) {
    return (
      <div onClick={onToggle} style={{ width: 40, background: t.panel, borderRight: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 12, cursor: 'pointer', flexShrink: 0, gap: 10, color: t.inkSoft }}>
        <PIcon name="chevR" size={14}></PIcon>
        <span style={{ writingMode: 'vertical-rl', fontSize: 11, fontWeight: 800, letterSpacing: 1.5, fontFamily: t.body }}>PARTS</span>
      </div>
    );
  }
  return (
    <div style={{ width: 230, background: t.panel, borderRight: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 12, marginBottom: 8, padding: '0 10px', border: `1px solid ${q ? t.accent : t.panelBorder}`, color: t.inkSoft }}>
        <PIcon name="search" size={14}></PIcon>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search parts…"
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontFamily: t.body, fontSize: 12, color: t.ink, padding: '9px 0', minWidth: 0 }}></input>
        {q && <span onClick={() => setQ('')} style={{ cursor: 'pointer' }}><PIcon name="x" size={12}></PIcon></span>}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 12px' }}>
        {filtered.length === 0 && <div style={{ fontSize: 12, color: t.faint, fontFamily: t.body, padding: '8px 2px', lineHeight: 1.5 }}>No parts match “{q}”. The full library will grow with every reviewed datasheet.</div>}
        {filtered.map(([cat, parts]) => (
          <div key={cat}>
            <div style={{ fontSize: 10, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.8, margin: '10px 0 6px', fontFamily: t.body }}>{cat}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {parts.map(([n, sub, id]) => (
                <div key={n} draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', JSON.stringify({ id, name: n })); e.dataTransfer.effectAllowed = 'copy'; }}
                  title="Drag onto the canvas"
                  style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '6px 8px', border: `1px solid ${t.panelBorder}`, background: t.canvas, cursor: 'grab' }}>
                  <div style={{ width: 26, height: 26, background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.accent, flexShrink: 0 }}><PIcon name="chip" size={14}></PIcon></div>
                  <div style={{ lineHeight: 1.2, minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: t.ink, fontFamily: t.body, whiteSpace: 'nowrap' }}>{n}</div>
                    <div style={{ fontSize: 9.5, color: t.inkSoft, fontFamily: t.mono, whiteSpace: 'nowrap' }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{ marginTop: 12, fontSize: 10.5, color: t.faint, lineHeight: 1.5, fontFamily: t.body }}>
          Specs sourced from manufacturer datasheets & official Arduino docs.
        </div>
      </div>
    </div>
  );
}

/* ---------- part popover (tap-for-value) ---------- */
const PART_INFO = {
  uno: { title: 'Arduino Uno R3', sub: 'ATmega328P · 14 digital · 6 analog', editable: null },
  r1: { title: 'R1 · Resistance', sub: null, editable: 'rValue', options: ['100 Ω', '220 Ω', '330 Ω', '1 kΩ', '10 kΩ'] },
  led1: { title: 'LED1 · Color', sub: null, editable: 'ledColor', options: ['Red', 'Green', 'Yellow', 'Blue'] },
  sw1: { title: 'SW1 · Push button', sub: 'tactile 6 mm · wired to D2 + GND', editable: null },
  bz1: { title: 'BZ1 · Piezo buzzer', sub: 'passive · D8 + GND · tone()', editable: null },
};
function ledCurrent(rValue) {
  const ohms = { '100 Ω': 100, '220 Ω': 220, '330 Ω': 330, '1 kΩ': 1000, '10 kΩ': 10000 }[rValue] || 220;
  return Math.round((5 - 2) / ohms * 1000 * 10) / 10;
}
function PartPopover({ t, part, x, y, rValue, ledColor, onSet, onClose, containerW }) {
  const info = PART_INFO[part];
  if (!info) return null;
  const W = 270;
  const left = Math.min(Math.max(10, x - W / 2), (containerW || 800) - W - 10);
  const mA = ledCurrent(rValue);
  const over = mA > 20;
  const flip = y < 200; // open below the tap point when near the top edge
  return (
    <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', left, top: flip ? y + 16 : Math.max(10, y - 10), transform: flip ? 'none' : 'translateY(-100%)', width: W, background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig, padding: 14, zIndex: 30, fontFamily: t.body }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: t.ink }}>{info.title}</div>
        <span onClick={onClose} style={{ marginLeft: 'auto', color: t.inkSoft, cursor: 'pointer' }}><PIcon name="x" size={13}></PIcon></span>
      </div>
      {info.sub && <div style={{ fontSize: 11, color: t.inkSoft, fontFamily: t.mono, marginTop: 4 }}>{info.sub}</div>}
      {info.editable && (
        <div style={{ display: 'flex', gap: 5, marginTop: 10, flexWrap: 'wrap' }}>
          {info.options.map((v) => {
            const active = (info.editable === 'rValue' ? rValue : ledColor) === v;
            return (
              <span key={v} onClick={() => onSet(info.editable, v)} style={{ fontSize: 11.5, fontWeight: 700, fontFamily: t.mono, padding: '5px 10px', cursor: 'pointer', background: active ? t.accent : t.canvas, color: active ? '#fff' : t.ink, border: `1px solid ${active ? t.accent : t.panelBorder}` }}>{v}</span>
            );
          })}
        </div>
      )}
      {part === 'r1' && (
        <div style={{ marginTop: 10, fontSize: 11, color: over ? t.err : t.inkSoft, background: over ? t.errSoft : t.accentSoft, padding: '7px 10px', lineHeight: 1.45 }}>
          {over
            ? <span><b>⚠ {mA} mA</b> exceeds LED1's 20 mA rating — pick 220 Ω or higher.</span>
            : <span><b>Bands update live.</b> {rValue} puts LED1 at ~{mA} mA — safely under its 20 mA rating.</span>}
        </div>
      )}
      {part === 'led1' && (
        <div style={{ marginTop: 10, fontSize: 11, color: t.inkSoft, background: t.accentSoft, padding: '7px 10px', lineHeight: 1.45 }}>
          Forward voltage ~2.0 V · 20 mA max. Color is visual only — wiring stays the same.
        </div>
      )}
    </div>
  );
}

/* ---------- iteration strip ---------- */
function IterationStrip({ t, selected, onSelect, onConfirm, onManual }) {
  const keys = ['A', 'B', 'C'];
  const idx = keys.indexOf(selected);
  return (
    <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 14, display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '96%', gap: 10, background: t.panel, border: `1px solid ${t.panelBorder}`, padding: 10, boxShadow: t.shadowBig, zIndex: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={() => onSelect(keys[(idx + 2) % 3])} style={{ width: 34, height: 56, border: `1px solid ${t.panelBorder}`, background: 'transparent', color: t.ink, cursor: 'pointer', fontSize: 14 }}>◀</button>
        <div style={{ display: 'flex', gap: 8 }}>
          {keys.map((k) => {
            const m = ROUTE_META[k];
            const sel = selected === k;
            return (
              <div key={k} onClick={() => onSelect(k)} style={{ border: `2px solid ${sel ? t.accent : t.panelBorder}`, background: t.canvas, cursor: 'pointer', position: 'relative', padding: 2 }}>
                <CircuitThumb route={k} width={96}></CircuitThumb>
                <div style={{ position: 'absolute', top: 4, left: 6, fontSize: 10, fontWeight: 800, color: sel ? t.accent : t.inkSoft, fontFamily: t.body }}>{k}{sel ? ' ✓' : ''}</div>
                {m.rec && <div style={{ position: 'absolute', bottom: 4, left: 6, fontSize: 8.5, fontWeight: 800, color: '#fff', background: t.ok, padding: '2px 6px', letterSpacing: 0.4, fontFamily: t.body }}>RECOMMENDED</div>}
              </div>
            );
          })}
        </div>
        <button onClick={() => onSelect(keys[(idx + 1) % 3])} style={{ width: 34, height: 56, border: `1px solid ${t.panelBorder}`, background: 'transparent', color: t.ink, cursor: 'pointer', fontSize: 14 }}>▶</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 230px', minWidth: 230 }}>
        <div style={{ width: 1, height: 56, background: t.panelBorder, flexShrink: 0 }}></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, color: t.inkSoft, fontFamily: t.body, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <b style={{ color: t.ink }}>Wiring {selected}</b> · {ROUTE_META[selected].sub}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={onConfirm} style={{ flex: 1, height: 34, background: t.accent, color: '#fff', border: 'none', fontFamily: t.body, fontSize: 12.5, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }}>
              <PIcon name="check" size={13}></PIcon>Use this wiring
            </button>
            <button onClick={onManual} title="Keep the parts, wire them yourself" style={{ height: 34, padding: '0 12px', background: 'transparent', color: t.ink, border: `1px solid ${t.panelBorder}`, fontFamily: t.body, fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
              <PIcon name="wire" size={14}></PIcon>Wire it myself
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- sim overlays ---------- */
function SimBanner({ t, seconds, onStop }) {
  return (
    <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 10, background: '#2F4A38', color: '#DFF2E4', padding: '8px 16px', boxShadow: '0 6px 20px rgba(40,70,50,0.3)', zIndex: 15, fontFamily: "'Hanken Grotesk', sans-serif" }}>
      <span className="ob-pulse" style={{ width: 9, height: 9, background: '#8BE06B', display: 'inline-block' }}></span>
      <span style={{ fontSize: 12.5, fontWeight: 800 }}>Simulating</span>
      <span style={{ fontSize: 12, fontFamily: "'IBM Plex Mono', monospace", opacity: 0.85 }}>{seconds}</span>
      <span style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.25)' }}></span>
      <span onClick={onStop} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}><PIcon name="stop" size={12}></PIcon>Stop</span>
    </div>
  );
}
function SerialMonitor({ t, lines }) {
  const ref = React.useRef(null);
  React.useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [lines]);
  return (
    <div style={{ position: 'absolute', left: 12, bottom: 12, width: 320, background: '#26241F', padding: '10px 13px', zIndex: 14, fontFamily: "'IBM Plex Mono', monospace" }}>
      <div style={{ fontSize: 9.5, color: '#A89F8D', letterSpacing: 1, marginBottom: 6 }}>SERIAL MONITOR · 9600 baud</div>
      <div ref={ref} style={{ maxHeight: 92, overflowY: 'auto' }}>
        {lines.map((l, i) => <div key={i} style={{ fontSize: 11, color: i === lines.length - 1 ? '#8BE06B' : '#D8D2C2', lineHeight: 1.6 }}>{l}</div>)}
      </div>
    </div>
  );
}
function ProbeTip({ t, pressed }) {
  return (
    <div style={{ position: 'absolute', right: 16, top: 56, background: '#26241F', color: '#F4EFE3', padding: '9px 13px', zIndex: 14, fontFamily: "'IBM Plex Mono', monospace", boxShadow: '0 8px 22px rgba(0,0,0,0.25)' }}>
      <div style={{ fontSize: 9.5, color: '#A89F8D', letterSpacing: 1 }}>PROBE · LED1 anode</div>
      <div style={{ fontSize: 17, fontWeight: 700, color: pressed ? '#8BE06B' : '#D8D2C2' }}>{pressed ? '1.98 V' : '0.00 V'}</div>
      <div style={{ fontSize: 10.5, color: '#D8D2C2' }}>{pressed ? '13.6 mA through R1' : 'no current'}</div>
    </div>
  );
}

/* ---------- empty canvas hint ---------- */
function EmptyHint({ t }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, color: t.inkSoft, pointerEvents: 'none' }}>
      <div style={{ width: 80, height: 80, border: `2px dashed ${t.panelBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PIcon name="plus" size={24}></PIcon></div>
      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: t.body }}>Drag a part in, or ask the assistant</div>
    </div>
  );
}

/* ---------- loose parts (dragged from library) ---------- */
function loosePartArt(lib) {
  if (lib === 'led_5mm' || lib === 'rgb_led') return <svg viewBox="-22 -36 44 86" width="26"><PLed></PLed></svg>;
  if (lib === 'resistor') return <svg viewBox="-48 -16 96 32" width="58"><PResistor></PResistor></svg>;
  if (lib === 'button') return <svg viewBox="-38 -32 76 64" width="44"><PButton></PButton></svg>;
  if (lib === 'buzzer') return <svg viewBox="-32 -32 64 80" width="38"><PBuzzer></PBuzzer></svg>;
  return (
    <svg viewBox="0 0 56 40" width="50">
      <rect x="4" y="6" width="48" height="28" fill="#2F2C26"></rect>
      {[0, 1, 2, 3].map((i) => <rect key={'a' + i} x={10 + i * 11} y="2" width="4" height="4" fill="#C9A84C"></rect>)}
      {[0, 1, 2, 3].map((i) => <rect key={'b' + i} x={10 + i * 11} y="34" width="4" height="4" fill="#C9A84C"></rect>)}
    </svg>
  );
}
function LoosePart({ t, p, onMove, onRemove }) {
  const down = (e) => {
    e.stopPropagation();
    const start = { x: e.clientX, y: e.clientY, px: p.x, py: p.y };
    const move = (ev) => onMove(p.key, start.px + ev.clientX - start.x, start.py + ev.clientY - start.y);
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  return (
    <div onPointerDown={down} onClick={(e) => e.stopPropagation()} className="ob-loose"
      style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%,-50%)', cursor: 'grab', zIndex: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, userSelect: 'none', touchAction: 'none' }}>
      {loosePartArt(p.lib)}
      <span style={{ fontSize: 9.5, fontFamily: t.mono, color: t.inkSoft, background: t.panel, padding: '1px 5px', border: `1px solid ${t.panelBorder}`, whiteSpace: 'nowrap' }}>{p.name} · unwired</span>
      <span className="ob-loose-x" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onRemove(p.key); }}
        style={{ position: 'absolute', top: -12, right: -14, width: 18, height: 18, background: t.errSoft, color: t.err, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid #E2B4AC', fontSize: 11, fontWeight: 800 }}>×</span>
    </div>
  );
}

Object.assign(window, { TopBar, LibraryPanelProto, PartPopover, IterationStrip, SimBanner, SerialMonitor, ProbeTip, EmptyHint, ledCurrent, LoosePart });
