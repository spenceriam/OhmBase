// proto-marketing.jsx — true landing/marketing page with LIVE looping demos
// Depends on proto-theme.jsx, proto-circuit.jsx

/* ===== Demo 1: auto-wire (place → ghost → solid, looping) ===== */
function DemoAutoWire({ t }) {
  const [step, setStep] = React.useState(0); // 0 place..3, 4 ghost, 5 solid, hold, reset
  React.useEffect(() => {
    const seq = [[400, 1], [350, 2], [350, 3], [350, 4], [700, 5], [2600, 0]];
    let idx = 0, to;
    const run = () => {
      const [delay, val] = seq[idx];
      to = setTimeout(() => { setStep(val); idx = (idx + 1) % seq.length; run(); }, delay);
    };
    run();
    return () => clearTimeout(to);
  }, []);
  const placing = step < 4 ? step : null;
  const phase = step === 4 ? 'picking' : 'built';
  const hideWires = step < 4;
  return (
    <DemoFrame t={t} label="Auto-wiring" caption="Parts place, then wires route — color-coded, no crossings.">
      <CircuitView t={t} phase={phase} sim={false} pressed={false} route="A"
        selected={null} highlightNet={null} rValue="220 Ω" ledColor="Red" buzzer="none"
        placing={placing} hideWires={hideWires} pinLabels={false} width="100%"></CircuitView>
    </DemoFrame>
  );
}

/* ===== Demo 2: simulate (auto button press loop) ===== */
function DemoSimulate({ t }) {
  const [pressed, setPressed] = React.useState(false);
  React.useEffect(() => {
    const iv = setInterval(() => setPressed((p) => !p), 1500);
    return () => clearInterval(iv);
  }, []);
  return (
    <DemoFrame t={t} label="Live simulation" caption="Press the button — the LED responds and pins read HIGH/LOW.">
      <CircuitView t={t} phase="built" sim={true} pressed={pressed} route="A"
        selected={null} highlightNet={null} rValue="220 Ω" ledColor="Red" buzzer="none"
        placing={null} hideWires={false} pinLabels={false} onButtonTap={() => {}} width="100%"></CircuitView>
    </DemoFrame>
  );
}

/* ===== Demo 3: wiring ↔ schematic toggle (auto) ===== */
function DemoViews({ t }) {
  const [view, setView] = React.useState('wiring');
  React.useEffect(() => {
    const iv = setInterval(() => setView((v) => v === 'wiring' ? 'schematic' : 'wiring'), 2600);
    return () => clearInterval(iv);
  }, []);
  return (
    <DemoFrame t={t} label="Two synced views" caption="Friendly realistic parts, or standard schematic — one click."
      pill={<div style={{ display: 'flex', border: `1px solid ${t.panelBorder}`, fontSize: 10.5, fontWeight: 700 }}>
        <div style={{ padding: '3px 9px', background: view === 'wiring' ? t.accentSoft : 'transparent', color: view === 'wiring' ? t.ink : t.inkSoft }}>Wiring</div>
        <div style={{ padding: '3px 9px', background: view === 'schematic' ? t.accentSoft : 'transparent', color: view === 'schematic' ? t.ink : t.inkSoft }}>Schematic</div>
      </div>}>
      {view === 'wiring'
        ? <CircuitView t={t} phase="built" sim={false} pressed={false} route="A" selected={null} highlightNet={null} rValue="220 Ω" ledColor="Red" buzzer="none" placing={null} hideWires={false} pinLabels={false} width="100%"></CircuitView>
        : <div style={{ background: '#FBF7EC', display: 'flex', justifyContent: 'center', padding: '12px 0' }}><SchematicView t={t} width={300} rValue="220 Ω" ledColor="Red" buzzer={false}></SchematicView></div>}
    </DemoFrame>
  );
}

function DemoFrame({ t, label, caption, pill, children }) {
  return (
    <div style={{ background: t.panel, border: `1px solid ${t.panelBorder}`, boxShadow: t.shadow, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 14px', borderBottom: `1px solid ${t.panelBorder}` }}>
        <span style={{ width: 7, height: 7, borderRadius: 99, background: t.accent }}></span>
        <span style={{ fontFamily: t.head, fontSize: 13, fontWeight: 700, color: t.ink, whiteSpace: 'nowrap' }}>{label}</span>
        <div style={{ marginLeft: 'auto' }}>{pill}</div>
      </div>
      <div style={{ background: t.canvas, backgroundImage: 'radial-gradient(rgba(110,95,70,0.16) 1px, transparent 1px)', backgroundSize: '16px 16px', minHeight: 188, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 16px', overflow: 'hidden' }}>
        <div style={{ width: '92%', maxWidth: 320 }}>{children}</div>
      </div>
      <div style={{ padding: '10px 14px', fontSize: 12, color: t.inkSoft, lineHeight: 1.5 }}>{caption}</div>
    </div>
  );
}

/* ===== correctness trust strip ===== */
function TrustStrip({ t }) {
  const steps = [
    ['Real parts', 'Datasheet-accurate pinouts & ratings'],
    ['Netlist', 'AI fills structured connections, never draws'],
    ['Rule check', 'Code verifies — no shorts, no fried LEDs'],
    ['You confirm', 'Ghost preview; nothing lands unapproved'],
  ];
  return (
    <div style={{ background: t.panel, border: `1px solid ${t.panelBorder}`, padding: '22px 24px' }}>
      <div style={{ fontFamily: t.head, fontSize: 15, fontWeight: 700, color: t.ink }}>Wiring you can trust</div>
      <div style={{ fontSize: 12.5, color: t.inkSoft, marginTop: 4, lineHeight: 1.5, maxWidth: 560 }}>
        The model proposes against real part definitions; deterministic checks and routing do the rest. Correctness is a property of the system — not a hope about the model.
      </div>
      <div style={{ display: 'flex', gap: 0, marginTop: 16, flexWrap: 'wrap' }}>
        {steps.map(([h, b], i) => (
          <React.Fragment key={h}>
            <div style={{ flex: '1 1 150px', minWidth: 130 }}>
              <div style={{ fontFamily: t.mono, fontSize: 11, color: t.accent, fontWeight: 600 }}>{String(i + 1).padStart(2, '0')}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: t.ink, marginTop: 3 }}>{h}</div>
              <div style={{ fontSize: 11.5, color: t.inkSoft, marginTop: 3, lineHeight: 1.45 }}>{b}</div>
            </div>
            {i < steps.length - 1 && <div style={{ alignSelf: 'center', color: t.faint, padding: '0 10px' }}>→</div>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function MarketingPage({ t, onGetStarted }) {
  const cta = (primary) => ({
    height: 46, padding: '0 24px', display: 'inline-flex', alignItems: 'center', gap: 9,
    background: primary ? t.accent : 'transparent', color: primary ? '#fff' : t.ink,
    border: `1px solid ${primary ? t.accent : t.panelBorder}`, fontFamily: t.body, fontSize: 15, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
  });
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, overflowY: 'auto', fontFamily: t.body }}>
      {/* top nav */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '20px 32px', maxWidth: 1080, margin: '0 auto' }}>
        <Wordmark t={t} size={24}></Wordmark>
        <div style={{ flex: 1 }}></div>
        <button onClick={onGetStarted} style={{ ...cta(true), height: 38, fontSize: 13.5, padding: '0 16px' }}>Open OhmBase</button>
      </div>

      {/* hero — centered, text only */}
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '64px 32px 0', textAlign: 'center' }}>
        <h1 style={{ fontFamily: t.head, fontSize: 48, lineHeight: 1.07, fontWeight: 800, color: t.ink, letterSpacing: -1.2, margin: 0 }}>
          Describe a circuit.<br></br>OhmBase wires it <span style={{ color: t.accent }}>correctly.</span>
        </h1>
        <p style={{ fontSize: 17, color: t.inkSoft, lineHeight: 1.6, marginTop: 18, maxWidth: 500, marginLeft: 'auto', marginRight: 'auto' }}>
          From a plain-English idea to real, correctly-wired parts — with code you can run on the actual board.
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'center' }}>
          <button onClick={onGetStarted} style={cta(true)}><PIcon name="spark" size={16} fill="currentColor" sw={0}></PIcon>Get started</button>
        </div>
        <div style={{ fontSize: 11.5, color: t.faint, marginTop: 14, fontFamily: t.mono }}>Runs in your browser · exports real Arduino sketches</div>
      </div>

      {/* how it works — 3 brief steps */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '56px 32px 8px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            ['1', 'Describe it', 'Type what you want in plain words — “a button that lights an LED.”'],
            ['2', 'OhmBase wires it', 'Real parts are placed and wired correctly, with options to choose from.'],
            ['3', 'Test and build', 'Simulate on screen, then copy the matching code to your real board.'],
          ].map(([n, h, b]) => (
            <div key={n} style={{ background: t.panel, border: `1px solid ${t.panelBorder}`, padding: '16px 18px' }}>
              <div style={{ fontFamily: t.mono, fontSize: 12, color: t.accent, fontWeight: 600 }}>{n}</div>
              <div style={{ fontFamily: t.head, fontSize: 15, fontWeight: 700, color: t.ink, marginTop: 4 }}>{h}</div>
              <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.5, marginTop: 4 }}>{b}</div>
            </div>
          ))}
        </div>
      </div>

      {/* final CTA */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 32px 24px' }}>
        <div style={{ background: t.ink, color: '#FAF6EE', padding: '30px 32px', display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 320px' }}>
            <div style={{ fontFamily: t.head, fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Build your first circuit in a minute.</div>
            <div style={{ fontSize: 13.5, opacity: 0.8, marginTop: 6, lineHeight: 1.5 }}>No setup, no risk to real hardware.</div>
          </div>
          <button onClick={onGetStarted} style={{ height: 46, padding: '0 24px', background: t.accent, color: '#fff', border: 'none', fontFamily: t.body, fontSize: 15, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 9, whiteSpace: 'nowrap' }}>
            <PIcon name="spark" size={16} fill="currentColor" sw={0}></PIcon>Get started
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 20, fontSize: 12, color: t.faint }}>
          <Wordmark t={t} size={15}></Wordmark>
          <span style={{ marginLeft: 14 }}>© 2026 OhmBase · A warm place to build circuits</span>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MarketingPage });
