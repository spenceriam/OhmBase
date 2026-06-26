// section-flows.jsx — opening flows, AI home, AI persona modes
// Depends on shared.jsx (+ ThLogo etc. from section-themes.jsx)

const FLOW_T = () => THEMES.maker;

function FlChrome({ children, title = 'Untitled circuit', height = '100%' }) {
  const t = FLOW_T();
  return (
    <div style={{ width: '100%', height, background: t.bg, display: 'flex', flexDirection: 'column', fontFamily: t.bodyFont, overflow: 'hidden' }}>
      <div style={{ height: 48, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', background: t.panel, borderBottom: `1px solid ${t.panelBorder}`, flexShrink: 0 }}>
        <ThLogo t={t} size={17}></ThLogo>
        <div style={{ width: 1, height: 20, background: t.panelBorder }}></div>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: t.ink }}>{title}</span>
        <div style={{ flex: 1 }}></div>
        <ThIconBtn t={t} name="play" primary label="Simulate"></ThIconBtn>
      </div>
      <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>{children}</div>
    </div>
  );
}

/* ---------- Entry flow A: prompt-first ---------- */
function EntryPromptFirst() {
  const t = FLOW_T();
  return (
    <FlChrome title="New circuit">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <div style={{ fontFamily: t.headFont, fontSize: 26, fontWeight: 700, color: t.ink, letterSpacing: -0.5 }}>What are we building today?</div>
          <div style={{ width: 560, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 16, boxShadow: '0 10px 32px rgba(70,50,20,0.12)', padding: 16 }}>
            <div style={{ fontSize: 14.5, color: t.inkSoft, lineHeight: 1.5, minHeight: 44 }}>
              A night light: when the room gets dark, an LED fades on…<span style={{ borderLeft: `2px solid ${t.accent}`, marginLeft: 1 }}></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <span style={{ fontSize: 11.5, fontFamily: t.monoFont, color: t.inkSoft, border: `1px solid ${t.panelBorder}`, borderRadius: 7, padding: '4px 8px', display: 'flex', gap: 6, alignItems: 'center' }}><Icon name="chip" size={13}></Icon>Arduino Uno ▾</span>
              <span style={{ fontSize: 11.5, color: t.inkSoft, display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="spark" size={13}></Icon>Improve prompt</span>
              <div style={{ marginLeft: 'auto', height: 34, padding: '0 16px', borderRadius: 10, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13 }}>Build it<Icon name="send" size={14}></Icon></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {['Blink an LED', 'Button → LED', 'Dim with a knob', 'Traffic light'].map((s) => (
              <span key={s} style={{ fontSize: 12, fontWeight: 600, color: t.ink, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 999, padding: '6px 13px' }}>{s}</span>
            ))}
          </div>
          <div style={{ fontSize: 12, color: t.inkSoft }}>or <u>start from a blank canvas</u> · <u>browse starter projects</u></div>
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- Entry flow B: canvas-first ---------- */
function EntryCanvasFirst() {
  const t = FLOW_T();
  return (
    <FlChrome title="Untitled circuit">
      <div style={{ width: 170, background: t.panel, borderRight: `1px solid ${t.panelBorder}`, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: t.inkSoft, letterSpacing: 0.5 }}>PARTS</div>
        {[['Arduino Uno', <svg key="u" viewBox="0 0 300 210" width="46"><UnoArt></UnoArt></svg>], ['LED', <svg key="l" viewBox="-22 -36 44 86" width="17"><LedArt></LedArt></svg>], ['Resistor', <svg key="r" viewBox="-48 -16 96 32" width="44"><ResistorArt></ResistorArt></svg>], ['Button', <svg key="b" viewBox="-38 -32 76 64" width="32"><ButtonArt></ButtonArt></svg>]].map(([n, art]) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 8, border: `1px solid ${t.panelBorder}`, borderRadius: 9, padding: '7px 9px', background: t.canvas }}>
            <div style={{ width: 46, display: 'flex', justifyContent: 'center' }}>{art}</div>
            <span style={{ fontSize: 11, fontWeight: 700, color: t.ink }}>{n}</span>
          </div>
        ))}
        <div style={{ fontSize: 11, color: t.inkSoft, marginTop: 2 }}>+ 20 more…</div>
      </div>
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, color: t.inkSoft }}>
          <div style={{ width: 84, height: 84, borderRadius: 22, border: `2px dashed ${t.panelBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="plus" size={26}></Icon>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>Drag a part in, or ask the assistant below</div>
        </div>
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 14, width: 440, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 13, boxShadow: '0 6px 22px rgba(70,50,20,0.12)', padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 9 }}>
          <span style={{ color: t.accent }}><Icon name="spark" size={16} fill="currentColor" sw={0}></Icon></span>
          <span style={{ fontSize: 12.5, color: t.inkSoft }}>Describe a circuit to generate it…</span>
          <div style={{ marginLeft: 'auto', width: 28, height: 28, borderRadius: 8, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="send" size={13}></Icon></div>
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- Entry flow C: template gallery ---------- */
const STARTERS = [
  ['LED blink', 'Uno · 2 parts', '#F6E3DA'],
  ['Button → LED', 'Uno · 4 parts', '#E6ECE1'],
  ['Knob dimmer', 'Uno · 4 parts', '#F4E6CC'],
  ['Traffic light', 'Uno · 7 parts', '#DCEAE6'],
  ['Night light', 'Uno · 5 parts', '#F6E3DA'],
  ['Servo sweep', 'Uno · 3 parts', '#E6ECE1'],
  ['Temp readout', 'ESP32 · 3 parts', '#F4E6CC'],
  ['Distance alarm', 'Uno · 5 parts', '#DCEAE6'],
];
function EntryTemplates() {
  const t = FLOW_T();
  return (
    <FlChrome title="Start something">
      <div style={{ flex: 1, padding: '26px 34px', overflow: 'hidden' }}>
        <div style={{ fontFamily: t.headFont, fontSize: 22, fontWeight: 700, color: t.ink, letterSpacing: -0.4 }}>Start something</div>
        <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 4 }}>Every starter comes wired correctly, with matching example code.</div>
        <div style={{ display: 'flex', gap: 10, margin: '16px 0' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, background: t.panel, border: `1.5px solid ${t.accent}`, borderRadius: 12, padding: '12px 14px' }}>
            <span style={{ color: t.accent }}><Icon name="spark" size={17} fill="currentColor" sw={0}></Icon></span>
            <span style={{ fontSize: 13, color: t.inkSoft }}>Describe your own idea…</span>
            <div style={{ marginLeft: 'auto', fontSize: 12.5, fontWeight: 700, color: '#fff', background: t.accent, borderRadius: 8, padding: '6px 13px' }}>Generate</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 12, padding: '12px 16px', fontSize: 13, fontWeight: 700, color: t.ink }}>
            <Icon name="grid" size={15}></Icon>Blank canvas
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {STARTERS.map(([name, meta, c]) => (
            <div key={name} style={{ background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ height: 74, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg viewBox="-22 -36 44 86" width="22"><LedArt lit={name === 'LED blink'}></LedArt></svg>
              </div>
              <div style={{ padding: '9px 11px' }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: t.ink }}>{name}</div>
                <div style={{ fontSize: 10.5, color: t.inkSoft, fontFamily: t.monoFont, marginTop: 2 }}>{meta} · code ✓</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- AI home A: right panel ---------- */
function AiMsg({ who, children, chips }) {
  const t = FLOW_T();
  const me = who === 'me';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: me ? 'flex-end' : 'flex-start', gap: 6 }}>
      <div style={{
        maxWidth: '88%', fontSize: 12, lineHeight: 1.5, color: t.ink, padding: '9px 12px',
        background: me ? t.accentSoft : t.canvas, border: `1px solid ${me ? 'transparent' : t.panelBorder}`,
        borderRadius: 12, borderTopRightRadius: me ? 4 : 12, borderTopLeftRadius: me ? 12 : 4,
      }}>{children}</div>
      {chips && <div style={{ display: 'flex', gap: 6 }}>{chips.map((c) => (
        <span key={c} style={{ fontSize: 10.5, fontWeight: 700, color: t.inkSoft, border: `1px solid ${t.panelBorder}`, borderRadius: 999, padding: '3px 9px', background: t.panel }}>{c}</span>
      ))}</div>}
    </div>
  );
}
function AiHomePanel() {
  const t = FLOW_T();
  return (
    <FlChrome title="Night-light circuit">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircuitScene width={540}></CircuitScene>
        </div>
      </div>
      <div style={{ width: 300, background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 14px', borderBottom: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: t.accent }}><Icon name="spark" size={16} fill="currentColor" sw={0}></Icon></span>
          <span style={{ fontSize: 13, fontWeight: 700, color: t.ink, fontFamily: t.headFont }}>Assistant</span>
          <span style={{ marginLeft: 'auto', fontSize: 11, color: t.inkSoft, fontFamily: t.monoFont }}>Plain English ▾</span>
        </div>
        <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
          <AiMsg who="me">Add a button that turns the LED on while held.</AiMsg>
          <AiMsg who="ai" chips={['↩ Revert this', 'Explain why']}>
            Done — I added a <b>push button on D2</b> and wired it to 5V. The Uno's internal pull-down keeps the pin LOW until pressed. 2 new wires, 1 part.
          </AiMsg>
          <AiMsg who="me">Why no resistor on the button?</AiMsg>
          <AiMsg who="ai">Good catch to ask — we're using <code style={{ fontFamily: t.monoFont, fontSize: 11 }}>INPUT_PULLUP</code> in code instead of an external resistor. Want me to add a physical 10kΩ pull-down so the breadboard matches older tutorials?</AiMsg>
        </div>
        <div style={{ margin: 12, border: `1px solid ${t.panelBorder}`, borderRadius: 11, padding: '9px 11px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: t.inkSoft }}>Ask or change anything…</span>
          <div style={{ marginLeft: 'auto', width: 26, height: 26, borderRadius: 7, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="send" size={12}></Icon></div>
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- AI home B: bottom bar that expands ---------- */
function AiHomeBottom() {
  const t = FLOW_T();
  return (
    <FlChrome title="Night-light circuit">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 10 }}>
          <CircuitScene width={460}></CircuitScene>
        </div>
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 14, width: 560 }}>
          <div style={{ background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 16, boxShadow: '0 10px 32px rgba(70,50,20,0.14)', overflow: 'hidden' }}>
            <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, borderBottom: `1px solid ${t.panelBorder}`, maxHeight: 190 }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: t.inkSoft, letterSpacing: 0.6 }}>RECENT</div>
              <AiMsg who="me">Add a button that turns the LED on while held.</AiMsg>
              <AiMsg who="ai" chips={['↩ Revert this', 'Explain why']}>Added a <b>push button on D2</b> + 2 wires. Pin reads HIGH while pressed.</AiMsg>
            </div>
            <div style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', gap: 9 }}>
              <span style={{ color: t.accent }}><Icon name="spark" size={16} fill="currentColor" sw={0}></Icon></span>
              <span style={{ fontSize: 13, color: t.ink }}>Make the LED fade instead of switching<span style={{ borderLeft: `2px solid ${t.accent}` }}></span></span>
              <div style={{ marginLeft: 'auto', width: 30, height: 30, borderRadius: 9, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="send" size={14}></Icon></div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 7, fontSize: 11, color: t.inkSoft }}>Collapses to a single line when idle · canvas stays full-width</div>
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- Persona modes ---------- */
function PersonaCard() {
  const t = FLOW_T();
  const modes = [
    ['Concise', 'Added button on D2. 2 wires.', false],
    ['Plain English', 'I added a button on pin D2 — press it and the pin sees 5V, which the code reads as "on".', true],
    ['Technical', 'SW1 (SPST-NO) → D2 w/ INPUT_PULLUP, active-LOW. Net N7 added.', false],
    ['Teacher', 'Let\u2019s wire a button! A button is just a gap in the wire — pressing it closes the gap…', false],
  ];
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, padding: 20, fontFamily: t.bodyFont, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontFamily: t.headFont, fontSize: 15, fontWeight: 700, color: t.ink }}>Assistant voice</div>
      <div style={{ fontSize: 11.5, color: t.inkSoft, marginTop: -8 }}>Set once in settings, switchable per-message. Same action, different explanation depth.</div>
      {modes.map(([m, sample, active]) => (
        <div key={m} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: t.panel, border: `1.5px solid ${active ? t.accent : t.panelBorder}`, borderRadius: 12, padding: '10px 12px' }}>
          <div style={{ width: 16, height: 16, borderRadius: 999, border: `2px solid ${active ? t.accent : t.panelBorder}`, background: active ? t.accent : 'transparent', flexShrink: 0, marginTop: 2, boxShadow: active ? 'inset 0 0 0 3px #fff' : 'none' }}></div>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: t.ink }}>{m}</div>
            <div style={{ fontSize: 11.5, color: t.inkSoft, lineHeight: 1.45, fontFamily: m === 'Technical' ? t.monoFont : t.bodyFont }}>{sample}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionFlows() {
  return (
    <React.Fragment>
      <DCSection id="entry" title="5 · Opening flow" subtitle="What a new project feels like. All three can coexist (gallery as the home, prompt & blank as entries within it).">
        <DCArtboard id="entry-prompt" label="A · Prompt-first" width={920} height={620}><EntryPromptFirst></EntryPromptFirst></DCArtboard>
        <DCArtboard id="entry-canvas" label="B · Canvas-first" width={920} height={620}><EntryCanvasFirst></EntryCanvasFirst></DCArtboard>
        <DCArtboard id="entry-templates" label="C · Starter gallery (with code ✓)" width={920} height={620}><EntryTemplates></EntryTemplates></DCArtboard>
      </DCSection>
      <DCSection id="ai-home" title="6 · Where the AI lives" subtitle="Right panel keeps history visible and canvas stable; bottom bar maximizes canvas and feels lighter. Persona modes apply to both.">
        <DCArtboard id="ai-panel" label="A · Right copilot panel (Flux-style)" width={1060} height={640}><AiHomePanel></AiHomePanel></DCArtboard>
        <DCArtboard id="ai-bottom" label="B · Expanding bottom bar" width={1060} height={640}><AiHomeBottom></AiHomeBottom></DCArtboard>
        <DCArtboard id="ai-persona" label="C · Assistant voice modes" width={460} height={480}><PersonaCard></PersonaCard></DCArtboard>
      </DCSection>
    </React.Fragment>
  );
}

Object.assign(window, { SectionFlows });
