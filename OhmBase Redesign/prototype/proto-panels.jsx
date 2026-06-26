// proto-panels.jsx — AI panel (docked + floating), code panel, history, settings
// Depends on proto-theme.jsx

/* ---------- chat message ---------- */
function ChatMsg({ t, m, onRevert, onShowChange }) {
  const me = m.who === 'me';
  if (m.who === 'sys') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: t.mono, fontSize: 11, color: m.ok ? t.ok : t.inkSoft }}>
        <span style={{ width: 14, display: 'inline-flex' }}>{m.ok ? <PIcon name="check" size={13}></PIcon> : <span className="ob-spin" style={{ width: 10, height: 10, border: `2px solid ${t.panelBorder}`, borderTopColor: t.accent, borderRadius: '50%', display: 'inline-block' }}></span>}</span>
        {m.text}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: me ? 'flex-end' : 'flex-start', gap: 6 }}>
      <div style={{
        maxWidth: '90%', fontSize: 12.5, lineHeight: 1.55, color: t.ink, padding: '9px 12px', fontFamily: t.body,
        background: me ? t.accentSoft : t.canvas, border: `1px solid ${me ? 'transparent' : t.panelBorder}`,
      }} dangerouslySetInnerHTML={{ __html: m.html }}></div>
      {m.chips && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {m.chips.includes('revert') && (
            <button onClick={onRevert} style={{ fontFamily: t.body, fontSize: 11, fontWeight: 800, color: t.err, border: `1px solid #E2B4AC`, background: t.errSoft, padding: '4px 11px', cursor: 'pointer' }}>↩ Revert this change</button>
          )}
          {m.chips.includes('show') && (
            <button onClick={onShowChange} style={{ fontFamily: t.body, fontSize: 11, fontWeight: 700, color: t.inkSoft, border: `1px solid ${t.panelBorder}`, background: t.panel, padding: '4px 11px', cursor: 'pointer' }}>Show what changed</button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- AI panel (docked) ---------- */
function AIPanel({ t, chat, onSend, onRevert, onShowChange, persona, busy }) {
  const [input, setInput] = React.useState('');
  const endRef = React.useRef(null);
  React.useEffect(() => { if (endRef.current) endRef.current.scrollTop = endRef.current.scrollHeight; }, [chat]);
  const send = () => { if (input.trim() && !busy) { onSend(input.trim()); setInput(''); } };
  return (
    <div style={{ width: 300, background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ padding: '11px 14px', borderBottom: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: t.accent }}><PIcon name="spark" size={16} fill="currentColor" sw={0}></PIcon></span>
        <span style={{ fontSize: 13, fontWeight: 700, color: t.ink, fontFamily: t.head }}>Assistant</span>
        <span style={{ marginLeft: 'auto', fontSize: 10.5, color: t.inkSoft, fontFamily: t.body, fontWeight: 600 }}>{persona} ▾</span>
      </div>
      <div ref={endRef} style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 11, overflowY: 'auto' }}>
        {chat.length === 0 && <div style={{ fontSize: 12, color: t.faint, lineHeight: 1.5 }}>Describe a circuit or a change — “add a buzzer”, “why this resistor?”, “make the LED blue”…</div>}
        {chat.map((m, i) => <ChatMsg key={i} t={t} m={m} onRevert={onRevert} onShowChange={onShowChange}></ChatMsg>)}
      </div>
      <div style={{ margin: 12, border: `1px solid ${t.panelBorder}`, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask or change anything…" style={{ flex: 1, border: 'none', outline: 'none', fontFamily: t.body, fontSize: 12.5, color: t.ink, background: 'transparent' }}></input>
        <button onClick={send} style={{ width: 28, height: 28, border: 'none', background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><PIcon name="send" size={13}></PIcon></button>
      </div>
    </div>
  );
}

/* ---------- floating AI bubble + popup ---------- */
function FloatingAI({ t, chat, onSend, onRevert, onShowChange, persona, busy }) {
  const KEY = 'ohmbase_proto_bubble_pos';
  const [pos, setPos] = React.useState(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.x != null) return s; } catch (e) {}
    return { x: null, y: null };
  });
  const [open, setOpen] = React.useState(false);
  const drag = React.useRef(null);

  const onDown = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { dx: pt.clientX - r.left, dy: pt.clientY - r.top, moved: false };
    const move = (ev) => {
      const p = ev.touches ? ev.touches[0] : ev;
      drag.current.moved = true;
      const x = Math.min(Math.max(8, p.clientX - drag.current.dx), window.innerWidth - 64);
      const y = Math.min(Math.max(8, p.clientY - drag.current.dy), window.innerHeight - 64);
      setPos({ x, y });
    };
    const up = () => {
      window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up);
      setPos((p) => { if (p.x != null) localStorage.setItem(KEY, JSON.stringify(p)); return p; });
      if (!drag.current.moved) setOpen((o) => !o);
      drag.current = null;
    };
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move); window.addEventListener('touchend', up);
  };

  const style = pos.x != null
    ? { position: 'fixed', left: pos.x, top: pos.y }
    : { position: 'fixed', right: 22, bottom: 22 };

  return (
    <React.Fragment>
      <div onMouseDown={onDown} onTouchStart={onDown} title="Assistant (drag to move)"
        style={{ ...style, width: 54, height: 54, background: t.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'grab', boxShadow: t.shadowBig, zIndex: 60, userSelect: 'none' }}>
        <RobotBubbleIcon size={28}></RobotBubbleIcon>
      </div>
      {open && (
        <div style={{ position: 'fixed', right: 22, bottom: 88, width: 320, height: 420, background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig, display: 'flex', flexDirection: 'column', zIndex: 59 }}>
          <div style={{ padding: '10px 13px', borderBottom: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: t.accent }}><PIcon name="spark" size={15} fill="currentColor" sw={0}></PIcon></span>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: t.ink, fontFamily: t.head }}>Assistant</span>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: t.inkSoft, fontFamily: t.body, fontWeight: 600 }}>{persona}</span>
            <span onClick={() => setOpen(false)} style={{ color: t.inkSoft, cursor: 'pointer', marginLeft: 6 }}><PIcon name="x" size={14}></PIcon></span>
          </div>
          <FloatBody t={t} chat={chat} onSend={onSend} onRevert={onRevert} onShowChange={onShowChange} busy={busy}></FloatBody>
        </div>
      )}
    </React.Fragment>
  );
}
function FloatBody({ t, chat, onSend, onRevert, onShowChange, busy }) {
  const [input, setInput] = React.useState('');
  const endRef = React.useRef(null);
  React.useEffect(() => { if (endRef.current) endRef.current.scrollTop = endRef.current.scrollHeight; }, [chat]);
  const send = () => { if (input.trim() && !busy) { onSend(input.trim()); setInput(''); } };
  return (
    <React.Fragment>
      <div ref={endRef} style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
        {chat.map((m, i) => <ChatMsg key={i} t={t} m={m} onRevert={onRevert} onShowChange={onShowChange}></ChatMsg>)}
      </div>
      <div style={{ margin: 10, border: `1px solid ${t.panelBorder}`, padding: '7px 9px', display: 'flex', alignItems: 'center', gap: 7 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask or change anything…" style={{ flex: 1, border: 'none', outline: 'none', fontFamily: t.body, fontSize: 12, color: t.ink, background: 'transparent' }}></input>
        <button onClick={send} style={{ width: 26, height: 26, border: 'none', background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><PIcon name="send" size={12}></PIcon></button>
      </div>
    </React.Fragment>
  );
}

/* ---------- code panel ---------- */
function buildCodeLines(rValue, ledColor, buzzer) {
  const L = (text, net) => ({ text, net: net || null });
  const lines = [
    L('// OhmBase · Button → LED · Arduino Uno R3'),
    L(`// LED1 (${ledColor.toLowerCase()}) on D13 via R1 (${rValue}) · SW1 on D2${buzzer ? ' · BZ1 on D8' : ''}`),
    L(''),
    L('const int LED_PIN = 13;', 'd13_r1'),
    L('const int BTN_PIN = 2;', 'sw_d2'),
  ];
  if (buzzer) lines.push(L('const int BUZZ_PIN = 8;', 'buzz'));
  lines.push(L(''), L('void setup() {'),
    L('  pinMode(LED_PIN, OUTPUT);', 'd13_r1'),
    L('  pinMode(BTN_PIN, INPUT_PULLUP);  // no external resistor needed', 'sw_d2'));
  if (buzzer) lines.push(L('  pinMode(BUZZ_PIN, OUTPUT);', 'buzz'));
  lines.push(L('}'), L(''), L('void loop() {'),
    L('  bool pressed = digitalRead(BTN_PIN) == LOW;', 'sw_d2'),
    L('  digitalWrite(LED_PIN, pressed);', 'd13_r1'));
  if (buzzer) lines.push(
    L('  if (pressed) tone(BUZZ_PIN, 880);', 'buzz'),
    L('  else noTone(BUZZ_PIN);', 'buzz'));
  lines.push(L('}'));
  return lines;
}

function colorLine(l) {
  if (l.trim().startsWith('//')) return [['c', l]];
  const parts = [];
  const re = /(\/\/.*$|"[^"]*"|\b(?:const|int|void|bool|if|else)\b|\b(?:pinMode|digitalRead|digitalWrite|tone|noTone|setup|loop)\b|\b(?:OUTPUT|INPUT_PULLUP|LOW|HIGH)\b|\b\d+\b)/g;
  let last = 0, m;
  while ((m = re.exec(l)) !== null) {
    if (m.index > last) parts.push(['p', l.slice(last, m.index)]);
    const s = m[0];
    let k = 'p';
    if (s.startsWith('//')) k = 'c';
    else if (/^(const|int|void|bool|if|else)$/.test(s)) k = 'kw';
    else if (/^(pinMode|digitalRead|digitalWrite|tone|noTone|setup|loop)$/.test(s)) k = 'fn';
    else if (/^(OUTPUT|INPUT_PULLUP|LOW|HIGH)$/.test(s)) k = 'lit';
    else if (/^\d+$/.test(s)) k = 'num';
    parts.push([k, s]);
    last = m.index + s.length;
  }
  if (last < l.length) parts.push(['p', l.slice(last)]);
  return parts;
}
const CODE_COLORS = { c: '#7A8A6E', kw: '#00679C', fn: '#A05A2C', lit: '#7C3AAE', num: '#9E3325', p: '#33322E' };

function CodePanel({ t, rValue, ledColor, buzzer, onClose, onLineHover, hoverLine }) {
  const [copied, setCopied] = React.useState(null);
  const lines = buildCodeLines(rValue, ledColor, buzzer);
  const copy = (text, which) => {
    try { navigator.clipboard.writeText(text); } catch (e) {}
    setCopied(which); setTimeout(() => setCopied(null), 1400);
  };
  return (
    <div style={{ width: 390, background: '#FCFAF4', borderLeft: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderBottom: `1px solid ${t.panelBorder}`, background: t.panel }}>
        <span style={{ fontFamily: t.mono, fontSize: 12.5, color: t.ink, fontWeight: 700 }}>sketch.ino</span>
        <span style={{ fontSize: 10, fontFamily: t.mono, color: t.ok }}>matches circuit ✓</span>
        <div style={{ flex: 1 }}></div>
        <button onClick={() => copy(lines.map((x) => x.text).join('\n'), 'all')} style={{ fontFamily: t.body, fontSize: 11.5, fontWeight: 800, color: '#fff', background: t.accent, border: 'none', padding: '5px 11px', cursor: 'pointer' }}>
          {copied === 'all' ? 'Copied ✓' : 'Copy all'}
        </button>
        <span onClick={onClose} style={{ color: t.inkSoft, cursor: 'pointer' }}><PIcon name="x" size={15}></PIcon></span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0', fontFamily: t.mono, fontSize: 12 }}>
        {lines.map((ln, i) => (
          <div key={i}
            onMouseEnter={() => onLineHover(ln.net)}
            onMouseLeave={() => onLineHover(null)}
            style={{ display: 'flex', lineHeight: 1.8, background: hoverLine != null && ln.net === hoverLine ? '#EDF5E4' : 'transparent', position: 'relative' }}
            className="ob-codeline">
            <span style={{ width: 38, textAlign: 'right', paddingRight: 12, color: t.faint, userSelect: 'none', flexShrink: 0 }}>{i + 1}</span>
            <span contentEditable suppressContentEditableWarning spellCheck={false} style={{ outline: 'none', whiteSpace: 'pre', flex: 1 }}>
              {colorLine(ln.text).map(([k, s], j) => <span key={j} style={{ color: CODE_COLORS[k] }}>{s}</span>)}
            </span>
            <span onClick={() => copy(ln.text, i)} className="ob-linecopy" style={{ position: 'absolute', right: 8, top: 2, color: copied === i ? t.ok : t.faint, cursor: 'pointer', background: '#FCFAF4', paddingLeft: 6 }}>
              {copied === i ? <PIcon name="check" size={12}></PIcon> : <PIcon name="copy" size={12}></PIcon>}
            </span>
          </div>
        ))}
      </div>
      <div style={{ padding: '9px 14px', fontSize: 10.5, color: t.inkSoft, lineHeight: 1.5, borderTop: `1px solid ${t.panelBorder}`, background: t.panel }}>
        Lines are editable. Hover a pin line ↔ its net glows on the canvas. Copy a line (hover) or the whole sketch for the Arduino IDE.
      </div>
    </div>
  );
}

/* ---------- history panel ---------- */
function HistoryPanel({ t, checkpoints, onClose, onPreview, onRestore }) {
  return (
    <div style={{ width: 280, background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      <div style={{ padding: '11px 14px', borderBottom: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', gap: 8 }}>
        <PIcon name="clock" size={15} style={{ color: t.inkSoft }}></PIcon>
        <span style={{ fontSize: 13, fontWeight: 700, color: t.ink, fontFamily: t.head }}>History</span>
        <span onClick={onClose} style={{ marginLeft: 'auto', color: t.inkSoft, cursor: 'pointer' }}><PIcon name="x" size={14}></PIcon></span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
        {checkpoints.length === 0 && <div style={{ fontSize: 12, color: t.faint }}>No checkpoints yet.</div>}
        {[...checkpoints].reverse().map((c, idx, arr) => {
          const isCurrent = idx === 0;
          return (
            <div key={c.id} style={{ display: 'flex', gap: 10 }}
              onMouseEnter={() => !isCurrent && onPreview(c)} onMouseLeave={() => onPreview(null)}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 11, height: 11, background: isCurrent ? t.accent : t.panel, border: `2.5px solid ${isCurrent ? t.accent : t.panelBorder}`, flexShrink: 0 }}></div>
                {idx < arr.length - 1 && <div style={{ width: 2, flex: 1, background: t.panelBorder }}></div>}
              </div>
              <div style={{ paddingBottom: 16, flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: isCurrent ? 800 : 600, color: t.ink, lineHeight: 1.35 }}>{c.label}</div>
                <div style={{ fontSize: 10, color: t.inkSoft, fontFamily: t.mono, marginTop: 3 }}>{c.stamp}</div>
                {!isCurrent && (
                  <button onClick={() => onRestore(c)} style={{ marginTop: 6, fontFamily: t.body, fontSize: 10.5, fontWeight: 700, color: t.accent, border: `1px solid ${t.accentSoft}`, background: t.accentSoft, padding: '3px 9px', cursor: 'pointer' }}>Restore</button>
                )}
                {isCurrent && <div style={{ fontSize: 10, color: t.ok, fontFamily: t.mono, marginTop: 4 }}>current</div>}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ padding: '9px 14px', fontSize: 10.5, color: t.inkSoft, lineHeight: 1.5, borderTop: `1px solid ${t.panelBorder}` }}>
        Hover a checkpoint to preview it on the canvas. Restoring never deletes newer steps until you edit.
      </div>
    </div>
  );
}

/* ---------- settings modal ---------- */
function SetRow({ t, label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: `1px solid ${t.panelBorder}` }}>
      <div style={{ width: 170, fontSize: 12.5, fontWeight: 700, color: t.ink, flexShrink: 0 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}
function Toggle({ t, on, onChange }) {
  return (
    <div onClick={() => onChange(!on)} style={{ width: 38, height: 20, background: on ? t.accent : t.panelBorder, cursor: 'pointer', position: 'relative', transition: 'background 0.15s' }}>
      <div style={{ position: 'absolute', top: 2, left: on ? 20 : 2, width: 16, height: 16, background: '#fff', transition: 'left 0.15s' }}></div>
    </div>
  );
}
function Seg({ t, options, value, onChange }) {
  return (
    <div style={{ display: 'flex', border: `1px solid ${t.panelBorder}` }}>
      {options.map(([v, l]) => (
        <div key={v} onClick={() => onChange(v)} style={{ padding: '6px 12px', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', background: value === v ? t.accentSoft : 'transparent', color: value === v ? t.ink : t.inkSoft, borderRight: `1px solid ${t.panelBorder}` }}>{l}</div>
      ))}
    </div>
  );
}

function SettingsModal({ t, settings, onChange, onClose }) {
  const set = (k, v) => onChange({ ...settings, [k]: v });
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(50,40,28,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 70 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 560, maxHeight: '86vh', overflowY: 'auto', background: t.bg, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig, padding: '20px 24px 24px', fontFamily: t.body }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ fontFamily: t.head, fontSize: 17, fontWeight: 700, color: t.ink }}>Settings</div>
          <span onClick={onClose} style={{ marginLeft: 'auto', color: t.inkSoft, cursor: 'pointer' }}><PIcon name="x" size={16}></PIcon></span>
        </div>

        <div style={{ fontSize: 11, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.8, marginTop: 14 }}>APPEARANCE</div>
        <SetRow t={t} label="UI font">
          {Object.entries(UI_FONTS).map(([k, f]) => (
            <div key={k} onClick={() => set('uiFont', k)} style={{ padding: '6px 12px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: f.body, background: settings.uiFont === k ? t.accentSoft : 'transparent', color: settings.uiFont === k ? t.ink : t.inkSoft, border: `1px solid ${settings.uiFont === k ? t.accent : t.panelBorder}` }}>{f.name}</div>
          ))}
        </SetRow>
        <SetRow t={t} label="Accent color">
          {Object.entries(ACCENTS).map(([k, a]) => (
            <div key={k} onClick={() => set('accent', k)} title={a.name}
              style={{ width: 30, height: 30, background: a.accent, cursor: 'pointer', border: settings.accent === k ? `2.5px solid ${t.ink}` : '2.5px solid transparent', boxSizing: 'border-box' }}></div>
          ))}
          <span style={{ fontSize: 11, color: t.inkSoft, fontFamily: t.mono }}>{ACCENTS[settings.accent].name}</span>
        </SetRow>

        <div style={{ fontSize: 11, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.8, marginTop: 16 }}>ASSISTANT</div>
        <SetRow t={t} label="Writing style">
          <Seg t={t} value={settings.persona} onChange={(v) => set('persona', v)}
            options={[['concise', 'Concise'], ['plain', 'Plain English'], ['technical', 'Technical'], ['teacher', 'Teacher']]}></Seg>
        </SetRow>
        <SetRow t={t} label="Panel mode">
          <Seg t={t} value={settings.aiMode} onChange={(v) => set('aiMode', v)}
            options={[['docked', 'Docked panel'], ['floating', 'Floating bubble']]}></Seg>
        </SetRow>

        <div style={{ fontSize: 11, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.8, marginTop: 16 }}>CANVAS</div>
        <SetRow t={t} label="Pin labels"><Toggle t={t} on={settings.pinLabels} onChange={(v) => set('pinLabels', v)}></Toggle><span style={{ fontSize: 11, color: t.inkSoft }}>show pin names on parts</span></SetRow>
        <SetRow t={t} label="Airwires overlay"><Toggle t={t} on={settings.airwires} onChange={(v) => set('airwires', v)}></Toggle><span style={{ fontSize: 11, color: t.inkSoft }}>thin connection guides under routed wires</span></SetRow>
        <SetRow t={t} label="Wire colors">
          <span style={{ fontSize: 11.5, color: t.inkSoft }}>Standard code (red 5V · black GND · signal colors) — <b style={{ color: t.ink }}>always on</b>, for consistency with real wiring.</span>
        </SetRow>

        <div style={{ fontSize: 11, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.8, marginTop: 16 }}>SIMULATION</div>
        <SetRow t={t} label="Live canvas"><span style={{ fontSize: 11.5, color: t.inkSoft }}>parts animate, pin badges — <b style={{ color: t.ink }}>always on</b></span></SetRow>
        <SetRow t={t} label="Serial monitor"><Toggle t={t} on={settings.simSerial} onChange={(v) => set('simSerial', v)}></Toggle></SetRow>
        <SetRow t={t} label="Multimeter probe"><Toggle t={t} on={settings.simProbe} onChange={(v) => set('simProbe', v)}></Toggle><span style={{ fontSize: 11, color: t.inkSoft }}>hover pins/wires for V & mA</span></SetRow>
      </div>
    </div>
  );
}

Object.assign(window, { AIPanel, FloatingAI, CodePanel, HistoryPanel, SettingsModal, ChatMsg, buildCodeLines });
