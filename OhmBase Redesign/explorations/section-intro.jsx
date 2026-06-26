// section-intro.jsx — design brief / assumptions + AI-wiring-correctness strategy
// Depends on shared.jsx

function IntroBrief() {
  const t = THEMES.maker;
  const Row = ({ k, v }) => (
    <div style={{ display: 'flex', gap: 10, fontSize: 12.5, lineHeight: 1.5 }}>
      <div style={{ width: 150, fontWeight: 800, color: t.inkSoft, flexShrink: 0 }}>{k}</div>
      <div style={{ color: t.ink }}>{v}</div>
    </div>
  );
  return (
    <div style={{ width: '100%', height: '100%', background: '#FFFFFF', padding: 28, fontFamily: t.bodyFont, display: 'flex', flexDirection: 'column', gap: 13 }}>
      <div style={{ fontFamily: t.headFont, fontSize: 21, fontWeight: 700, color: t.ink, letterSpacing: -0.4 }}>OhmBase redesign — exploration brief</div>
      <div style={{ fontSize: 13, color: t.inkSoft, lineHeight: 1.55, marginTop: -6 }}>
        AI-assisted circuit design for Arduino/ESP projects. Warm and approachable for beginners, honest and precise for experts. Influences: TinkerCAD's friendliness, Flux's AI-with-approval model. Explicitly not: neon, cyberpunk, AI-slop gradients.
      </div>
      <div style={{ height: 1, background: t.panelBorder }}></div>
      <Row k="From your answers" v="Realistic pin-accurate parts + schematic toggle · AI wiring via iterations (ghost preview, strongest first) · all real wiring conventions · bigger library of real parts tied to starter projects · code route that matches real sketches · persona modes for the assistant · light mode · desktop + tablet."></Row>
      <Row k="Assumptions (veto any)" v="① Default theme used for flow mockups is 'Soft Maker' — purely so sections are comparable; nothing is decided. ② Mono type for pins/values in every direction. ③ Wire color code is fixed and not user-themeable by default. ④ Sim is mocked but staged so a model can drive each instrument. ⑤ Touch specifics deferred per your note."></Row>
      <Row k="How to review" v="Each numbered section explores one decision. Drag boards to rank, delete losers, comment on anything. Tell me winners (mixes welcome: 'theme A with D's accent') and I'll build the interactive prototype next."></Row>
    </div>
  );
}

function CorrectnessPipeline() {
  const t = THEMES.maker;
  const steps = [
    ['1 · Understand', 'Prompt → parts + intent', 'Model picks parts only from the curated library — never invents a component or a pin.'],
    ['2 · Netlist', 'Structured connections', 'AI emits data, not drawings: {LED1.anode → R1.a}, {R1.b → UNO.D13}. Pin names come from the library\u2019s real pinouts.'],
    ['3 · Rule check', 'Deterministic ERC', 'Code, not AI, verifies: every LED has a series resistor, no supply shorts, pins used within their capabilities (PWM, analog…), nothing floats.'],
    ['4 · Route', 'Layout engine', 'Wire paths are computed (90° bends, color code) — the model never freehands geometry. This is where iterations A/B/C come from.'],
    ['5 · Show & confirm', 'Ghost preview', 'You approve before anything lands. Failures loop back to step 2 with the rule-check error — invisible to the user.'],
  ];
  return (
    <div style={{ width: '100%', height: '100%', background: '#FFFFFF', padding: 26, fontFamily: t.bodyFont, display: 'flex', flexDirection: 'column' }}>
      <div style={{ fontFamily: t.headFont, fontSize: 18, fontWeight: 700, color: t.ink }}>Why AI wiring failed in 2025 — and the design that fixes it</div>
      <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.55, marginTop: 6, maxWidth: 860 }}>
        The old app asked the model to draw a schematic. Models are bad at drawing and good at structure. The fix is architectural and the UI above is built around it: <b style={{ color: t.ink }}>the model only ever fills in a netlist against real part definitions; deterministic code checks and routes it.</b> 40 years of wiring know-how lives in the rule set and the part library — places where it's checkable — not in the model's imagination.
      </div>
      <div style={{ display: 'flex', gap: 0, marginTop: 22, alignItems: 'stretch' }}>
        {steps.map(([n, sub, body], i) => (
          <React.Fragment key={n}>
            <div style={{ flex: 1, background: i === 2 ? t.accentSoft : '#FBF8F1', border: `1px solid ${i === 2 ? t.accent : t.panelBorder}`, borderRadius: 12, padding: '13px 14px' }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: i === 2 ? t.accent : t.ink }}>{n}</div>
              <div style={{ fontSize: 10.5, fontFamily: t.monoFont, color: t.inkSoft, margin: '3px 0 7px' }}>{sub}</div>
              <div style={{ fontSize: 11, color: t.ink, lineHeight: 1.5 }}>{body}</div>
            </div>
            {i < steps.length - 1 && <div style={{ alignSelf: 'center', padding: '0 6px', color: t.inkSoft, fontSize: 16 }}>→</div>}
          </React.Fragment>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
        {[
          ['What the UI guarantees', 'Ghost preview + confirm means a wrong wiring is a non-event, not a disaster. Rule-check results surface as friendly flags ("LED2 needs a resistor"), teaching while validating.'],
          ['What the library guarantees', 'Each part ships with real pinout, ratings, and valid-connection rules (e.g. servo signal → PWM-capable pin only). Adding a part = adding its rules once, correctly.'],
          ['What stays model-agnostic', 'Any capable model can fill a netlist schema. Swap Gemini for anything later — the canvas, checker and router don\u2019t change.'],
        ].map(([h, b]) => (
          <div key={h} style={{ flex: 1, borderTop: `3px solid ${t.accent}`, background: '#FBF8F1', borderRadius: '0 0 10px 10px', padding: '11px 13px' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: t.ink }}>{h}</div>
            <div style={{ fontSize: 11, color: t.inkSoft, lineHeight: 1.55, marginTop: 4 }}>{b}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionIntro() {
  return (
    <DCSection id="brief" title="0 · Brief, assumptions & how to review" subtitle="Read me first.">
      <DCArtboard id="brief-card" label="Brief & decision log" width={980} height={420}><IntroBrief></IntroBrief></DCArtboard>
    </DCSection>
  );
}

function SectionCorrectness() {
  return (
    <DCSection id="correctness" title="15 · AI wiring correctness — the strategy" subtitle="The reason this project stalled in Nov 2025, addressed as architecture. The UX in sections 7–9 is designed to sit on top of exactly this pipeline.">
      <DCArtboard id="pipeline" label="Netlist-first pipeline" width={1180} height={560}><CorrectnessPipeline></CorrectnessPipeline></DCArtboard>
    </DCSection>
  );
}

Object.assign(window, { SectionIntro, SectionCorrectness });
