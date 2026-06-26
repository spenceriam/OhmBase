// proto-landing.jsx — welcome / landing screen
// Depends on proto-theme.jsx, proto-circuit.jsx

const RECENT_PROJECTS = [
  { id: 'p1', name: 'Workbench status lamp', circuit: 'Button → LED · Uno R3', created: 'Jun 9, 2026', modified: 'Today, 9:42 AM', route: 'A' },
  { id: 'p2', name: 'Hallway night light', circuit: 'LDR + LED fade · Uno R3', created: 'Jun 4, 2026', modified: 'Jun 8, 2026 · 4:15 PM', route: 'B' },
  { id: 'p3', name: 'Kids’ traffic light game', circuit: '3 LEDs + button · Nano', created: 'May 27, 2026', modified: 'Jun 2, 2026 · 11:03 AM', route: 'C' },
];

const STARTER_GALLERY = [
  ['Blink an LED', 'Uno · 3 parts', 'The hello-world of hardware.'],
  ['Button → LED', 'Uno · 4 parts', 'Read an input, drive an output.'],
  ['Knob dimmer', 'Uno · 4 parts', 'Analog in, PWM out.'],
  ['Traffic light', 'Uno · 7 parts', 'Timing and sequencing.'],
  ['Night light', 'Uno · 5 parts', 'LDR sensing with fade.'],
  ['Servo sweep', 'Uno · 3 parts', 'Motion from pulses.'],
];

const EXAMPLE_PROMPTS = [
  'A reaction-time game: press the button as soon as the LED lights up',
  'A hallway night light that fades on when the room gets dark',
  'A soil-moisture monitor that blinks an LED when my plant needs water',
  'A door alarm that buzzes when the reed switch opens',
  'A desk fan speed controller using a potentiometer',
  'A parking sensor that beeps faster as the wall gets closer',
  'A room thermometer that shows the temperature on a 16×2 LCD',
  'A traffic-light sequence with red, yellow, and green LEDs',
];

const NAME_STOPWORDS = ['a', 'an', 'the', 'that', 'which', 'with', 'while', 'when', 'to', 'my', 'for', 'and', 'is', 'it', 'of', 'as', 'on', 'using', 'up'];
function deriveProjectName(p) {
  const words = p.replace(/[^\w\s]/g, ' ').split(/\s+/).filter((w) => w && !NAME_STOPWORDS.includes(w.toLowerCase())).slice(0, 4);
  if (!words.length) return '';
  const s = words.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function ChipMenu({ t, icon, value, options, onPick, open, onToggle, extra }) {
  return (
    <span style={{ position: 'relative' }}>
      <span onClick={(e) => { e.stopPropagation(); onToggle(); }}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: t.mono, fontSize: 11.5, color: t.inkSoft, border: `1px solid ${open ? t.accent : t.panelBorder}`, padding: '5px 10px', cursor: 'pointer', background: open ? t.accentSoft : 'transparent', userSelect: 'none' }}>
        <PIcon name={icon} size={13}></PIcon>{value} ▾
      </span>
      {open && (
        <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, minWidth: 200, background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadowBig, zIndex: 40 }}>
          {options.map((o) => (
            <div key={o} onClick={() => onPick(o)}
              style={{ padding: '8px 12px', fontFamily: t.mono, fontSize: 11.5, color: o === value ? t.ink : t.inkSoft, fontWeight: o === value ? 700 : 400, background: o === value ? t.accentSoft : 'transparent', cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8 }}>
              {o === value ? <PIcon name="check" size={12}></PIcon> : <span style={{ width: 12 }}></span>}{o}
            </div>
          ))}
          {extra}
        </div>
      )}
    </span>
  );
}

function useTypewriter(phrases, active) {
  const [text, setText] = React.useState('');
  const st = React.useRef({ i: 0, sub: 0, del: false });
  React.useEffect(() => {
    if (!active) { setText(''); st.current = { i: 0, sub: 0, del: false }; return; }
    let to;
    const tick = () => {
      const s = st.current;
      const full = phrases[s.i];
      if (!s.del) {
        s.sub++;
        setText(full.slice(0, s.sub));
        if (s.sub >= full.length) { s.del = true; to = setTimeout(tick, 3200); return; }
        to = setTimeout(tick, 38 + Math.random() * 45);
      } else {
        s.sub--;
        setText(full.slice(0, s.sub));
        if (s.sub <= 0) { s.del = false; s.i = (s.i + 1) % phrases.length; to = setTimeout(tick, 350); return; }
        to = setTimeout(tick, 20);
      }
    };
    to = setTimeout(tick, 500);
    return () => clearTimeout(to);
  }, [active, phrases]);
  return text;
}

function LandingScreen({ t, onStart, settings, onSettingsChange, onHome }) {
  const [prompt, setPrompt] = React.useState('');
  const [mode, setMode] = React.useState('prompt'); // prompt | gallery
  const [focused, setFocused] = React.useState(false);
  const animActive = mode === 'prompt' && !prompt && !focused;
  const typed = useTypewriter(EXAMPLE_PROMPTS, animActive);
  const fallbackEx = EXAMPLE_PROMPTS[0];
  const go = (text) => {
    const typedVal = prompt.trim();
    const seed = typedVal || fallbackEx;
    onStart(text || seed, null, deriveProjectName(seed) || 'Untitled circuit');
  };
  const btn = (primary) => ({
    height: 40, padding: '0 18px', display: 'inline-flex', alignItems: 'center', gap: 8,
    background: primary ? t.accent : t.panel, color: primary ? '#fff' : t.ink,
    border: primary ? `1px solid ${t.accent}` : `1px solid ${t.panelBorder}`,
    fontFamily: t.body, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
  });

  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, overflow: 'auto', fontFamily: t.body }}>
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '54px 32px 60px' }}>
        <span onClick={onHome} style={{ cursor: 'pointer', display: 'inline-flex' }}><Wordmark t={t} size={34}></Wordmark></span>
        <div style={{ fontFamily: t.head, fontSize: 21, fontWeight: 700, color: t.ink, marginTop: 26, letterSpacing: -0.3 }}>
          Welcome back. What are we building today?
        </div>
        <div style={{ fontSize: 14, color: t.inkSoft, lineHeight: 1.6, marginTop: 8, maxWidth: 620 }}>
          OhmBase turns plain-language ideas into real, correctly-wired circuits for Arduino and ESP boards —
          with matching code you can run on the actual hardware. Describe it, check the wiring, test it, build it.
        </div>

        {mode === 'prompt' && (
          <div style={{ marginTop: 24, background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadow }}>
            <div style={{ position: 'relative' }}>
              {animActive && (
                <div aria-hidden="true" style={{ position: 'absolute', top: 16, left: 18, right: 18, fontFamily: t.body, fontSize: 15, color: t.faint, pointerEvents: 'none', lineHeight: 1.4 }}>
                  {typed}<span className="ob-caret" style={{ borderLeft: `2px solid ${t.faint}`, marginLeft: 1 }}>&nbsp;</span>
                </div>
              )}
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } }}
                placeholder={focused ? 'Describe the circuit you want to build…' : ''}
                rows={2}
                style={{ position: 'relative', width: '100%', boxSizing: 'border-box', border: 'none', outline: 'none', resize: 'none', padding: '16px 18px 4px', fontFamily: t.body, fontSize: 15, color: t.ink, background: 'transparent' }}
              ></textarea>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px 12px' }}>
              <div style={{ flex: 1 }}></div>
              <button onClick={() => go()} style={btn(true)}>
                <PIcon name="spark" size={15} fill="currentColor" sw={0}></PIcon>Build it
              </button>
            </div>
          </div>
        )}

        {mode === 'gallery' && (
          <div style={{ marginTop: 24, background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadow, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ fontFamily: t.head, fontSize: 15, fontWeight: 700, color: t.ink }}>Starter projects</div>
              <div style={{ fontSize: 12, color: t.inkSoft }}>wired correctly, with matching runnable code</div>
              <span onClick={() => setMode('prompt')} style={{ marginLeft: 'auto', color: t.inkSoft, cursor: 'pointer' }}><PIcon name="x" size={15}></PIcon></span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 14 }}>
              {STARTER_GALLERY.map(([name, meta, sub]) => (
                <div key={name} onClick={() => onStart(null, { name, route: 'A' })}
                  style={{ background: t.canvas, border: `1px solid ${t.panelBorder}`, cursor: 'pointer' }}>
                  <div style={{ height: 64, background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <CircuitThumb route="A" width={86}></CircuitThumb>
                  </div>
                  <div style={{ padding: '9px 11px' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: t.ink }}>{name}</div>
                    <div style={{ fontSize: 10, color: t.inkSoft, fontFamily: t.mono, margin: '3px 0' }}>{meta} · code ✓</div>
                    <div style={{ fontSize: 11, color: t.inkSoft }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          {mode === 'gallery' ? (
            <button style={btn(false)} onClick={() => setMode('prompt')}>
              <PIcon name="spark" size={15}></PIcon>Describe your own idea
            </button>
          ) : (
            <button style={btn(false)} onClick={() => setMode('gallery')}>
              <PIcon name="book" size={15}></PIcon>Starter gallery
            </button>
          )}
          <button style={btn(false)} onClick={() => go('Blank canvas')}>
            <PIcon name="grid" size={15}></PIcon>Blank canvas
          </button>
        </div>
        {mode === 'prompt' && <div style={{ fontSize: 11, color: t.faint, marginTop: 8 }}>Your project gets a name from its description — rename it anytime from the title bar. Starters are named for you.</div>}

        {/* recent projects */}
        <div style={{ marginTop: 38 }}>
          <div style={{ fontFamily: t.head, fontSize: 14, fontWeight: 700, color: t.ink, marginBottom: 10 }}>Recent projects</div>
          <div style={{ border: `1px solid ${t.panelBorder}`, background: t.panel }}>
            {RECENT_PROJECTS.map((p, i) => (
              <div key={p.id} onClick={() => onStart(null, p)} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderTop: i ? `1px solid ${t.panelBorder}` : 'none', cursor: 'pointer' }}>
                <div style={{ width: 92, height: 62, background: t.canvas, border: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  <CircuitThumb route={p.route} width={88}></CircuitThumb>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: t.ink }}>{p.name}</div>
                  <div style={{ fontSize: 11.5, color: t.inkSoft, fontFamily: t.mono, marginTop: 3 }}>{p.circuit} · created {p.created} · modified {p.modified}</div>
                </div>
                <span style={{ color: t.faint }}><PIcon name="chevR" size={15}></PIcon></span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11.5, color: t.faint, marginTop: 8 }}>Projects are saved in this browser. Export anytime — cloud sync may come later.</div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { LandingScreen, RECENT_PROJECTS });
