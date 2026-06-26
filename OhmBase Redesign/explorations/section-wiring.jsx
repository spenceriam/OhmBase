// section-wiring.jsx — AI iteration picker, wiring conventions, hand-wiring, representation toggle
// Depends on shared.jsx + section-themes.jsx (ThLogo) + section-flows.jsx (FlChrome via window)

const WIR_T = () => THEMES.maker;

/* ---------- A: ghost preview + cycle chooser (user's concept) ---------- */
function IterCycle() {
  const t = WIR_T();
  return (
    <FlChrome title="Night-light circuit">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 8 }}>
          <CircuitScene width={560} wires="ghost"></CircuitScene>
        </div>
        {/* chooser */}
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 16, width: 470, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 14, boxShadow: '0 10px 30px rgba(70,50,20,0.16)', padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.inkSoft }}>◀</div>
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                Wiring 1 of 3
                <span style={{ fontSize: 10, fontWeight: 800, color: '#fff', background: '#3E8E5A', borderRadius: 999, padding: '2px 8px', letterSpacing: 0.4 }}>RECOMMENDED</span>
              </div>
              <div style={{ fontSize: 11.5, color: t.inkSoft, marginTop: 2 }}>Shortest wires · no crossings · 5 connections</div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${t.panelBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.ink }}>▶</div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
            <div style={{ flex: 1, height: 36, borderRadius: 9, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontSize: 13, fontWeight: 800 }}><Icon name="check" size={14}></Icon>Use this wiring</div>
            <div style={{ height: 36, borderRadius: 9, border: `1px solid ${t.panelBorder}`, color: t.inkSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 14px', fontSize: 13, fontWeight: 700 }}>Discard</div>
          </div>
        </div>
        <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', fontSize: 11.5, fontFamily: t.monoFont, color: t.inkSoft, background: t.panel, border: `1px dashed ${t.panelBorder}`, borderRadius: 999, padding: '5px 13px' }}>
          ghost preview — nothing is final until you confirm
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- B: side-by-side option cards ---------- */
function IterCards() {
  const t = WIR_T();
  const opts = [
    ['Option A', 'Shortest wires · no crossings', 'ortho', true],
    ['Option B', 'Jumper-wire curves · breadboard feel', 'curve', false],
    ['Option C', 'Tutorial layout · matches print diagrams', 'ortho', false],
  ];
  return (
    <div style={{ width: '100%', height: '100%', background: 'rgba(50,40,28,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.bodyFont }}>
      <div style={{ background: t.bg, borderRadius: 18, padding: 22, width: 920, boxShadow: '0 24px 70px rgba(40,30,15,0.35)' }}>
        <div style={{ fontFamily: t.headFont, fontSize: 17, fontWeight: 700, color: t.ink }}>Pick a wiring</div>
        <div style={{ fontSize: 12, color: t.inkSoft, marginTop: 3 }}>All three are electrically identical — choose the layout you find easiest to read.</div>
        <div style={{ display: 'flex', gap: 14, marginTop: 16 }}>
          {opts.map(([name, sub, style, rec]) => (
            <div key={name} style={{ flex: 1, background: t.panel, border: `2px solid ${rec ? t.accent : t.panelBorder}`, borderRadius: 13, overflow: 'hidden', position: 'relative' }}>
              {rec && <div style={{ position: 'absolute', top: 10, right: 10, fontSize: 9.5, fontWeight: 800, color: '#fff', background: '#3E8E5A', borderRadius: 999, padding: '3px 8px', letterSpacing: 0.4 }}>RECOMMENDED</div>}
              <div style={{ ...gridBg(t), padding: '8px 4px' }}>
                <CircuitScene width={262} wireStyle={style} wires={name === 'Option C' ? 'ghost' : 'routed'}></CircuitScene>
              </div>
              <div style={{ padding: '10px 12px', borderTop: `1px solid ${t.panelBorder}` }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: t.ink }}>{name}</div>
                <div style={{ fontSize: 11, color: t.inkSoft, marginTop: 2 }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <div style={{ height: 36, borderRadius: 9, border: `1px solid ${t.panelBorder}`, color: t.inkSoft, display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 13, fontWeight: 700 }}>Cancel</div>
          <div style={{ height: 36, borderRadius: 9, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 13, fontWeight: 800 }}>Apply Option A</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- C: docked thumbnail strip ---------- */
function IterStrip() {
  const t = WIR_T();
  return (
    <FlChrome title="Night-light circuit">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 6 }}>
          <CircuitScene width={520}></CircuitScene>
        </div>
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 12, display: 'flex', alignItems: 'center', gap: 10, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 14, padding: 10, boxShadow: '0 8px 26px rgba(70,50,20,0.14)' }}>
          {[['A', true, 'routed', 'ortho'], ['B', false, 'routed', 'curve'], ['C', false, 'ghost', 'ortho']].map(([k, sel, w, ws]) => (
            <div key={k} style={{ border: `2px solid ${sel ? t.accent : t.panelBorder}`, borderRadius: 9, overflow: 'hidden', position: 'relative', background: t.canvas }}>
              <CircuitScene width={128} wires={w} wireStyle={ws}></CircuitScene>
              <div style={{ position: 'absolute', top: 4, left: 6, fontSize: 10, fontWeight: 800, color: sel ? t.accent : t.inkSoft }}>{k}{sel ? ' ✓' : ''}</div>
            </div>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 4 }}>
            <div style={{ height: 32, borderRadius: 8, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 14px', fontSize: 12, fontWeight: 800 }}>Apply A</div>
            <div style={{ fontSize: 10.5, color: t.inkSoft, textAlign: 'center' }}>click = preview</div>
          </div>
        </div>
      </div>
    </FlChrome>
  );
}

/* ---------- wiring conventions: ratsnest → routed ---------- */
function ConventionRatsnest() {
  const t = WIR_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, fontFamily: t.bodyFont, display: 'flex' }}>
      {[['1 · Plan (airwires)', 'ratsnest', 'AI shows intent as thin dashed links first — instant, easy to sanity-check'], ['2 · Route (real wires)', 'routed', 'On confirm, links become color-coded wires with neat 90° bends']].map(([cap, w, sub], i) => (
        <div key={cap} style={{ flex: 1, borderRight: i === 0 ? `1px dashed ${t.panelBorder}` : 'none', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px 4px', fontSize: 13, fontWeight: 800, color: t.ink }}>{cap}</div>
          <div style={{ padding: '0 16px 6px', fontSize: 11, color: t.inkSoft, lineHeight: 1.4 }}>{sub}</div>
          <div style={{ flex: 1, ...gridBg(t), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircuitScene width={420} wires={w}></CircuitScene>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- conventions legend + net highlight + pin flags ---------- */
function ConventionRules() {
  const t = WIR_T();
  const rows = [
    [WIRE_COLORS.pwr, 'Power (5V / 3.3V)', 'always red'],
    [WIRE_COLORS.gnd, 'Ground', 'always black'],
    [WIRE_COLORS.sig, 'Signal · PWM', 'amber'],
    [WIRE_COLORS.sig2, 'Signal · digital in', 'blue'],
  ];
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, fontFamily: t.bodyFont, display: 'flex' }}>
      <div style={{ width: 250, padding: 18, borderRight: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ fontFamily: t.headFont, fontSize: 14, fontWeight: 700, color: t.ink }}>Real wire color code</div>
        {rows.map(([c, l, s]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 8, borderRadius: 4, background: c }}></div>
            <div><div style={{ fontSize: 12, fontWeight: 700, color: t.ink }}>{l}</div><div style={{ fontSize: 10.5, color: t.inkSoft, fontFamily: t.monoFont }}>{s}</div></div>
          </div>
        ))}
        <div style={{ height: 1, background: t.panelBorder, margin: '4px 0' }}></div>
        <div style={{ fontSize: 11.5, color: t.inkSoft, lineHeight: 1.5 }}>
          <b style={{ color: t.ink }}>Click any wire or pin</b> → its whole net glows and everything else dims (equipotential highlight).
        </div>
        <div style={{ fontSize: 11.5, color: t.inkSoft, lineHeight: 1.5 }}>
          <b style={{ color: '#C0392B' }}>Unconnected pins</b> pulse red until wired — nothing silently floats.
        </div>
      </div>
      <div style={{ flex: 1, ...gridBg(t), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <CircuitScene width={520} dim>
          {/* GND net highlighted */}
          <path d="M567,176 V442 H148 V348" fill="none" stroke="#3B3B3B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"></path>
          <path d="M567,176 V442 H148 V348" fill="none" stroke="#8BE06B" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity="0.35"></path>
          {/* unconnected pin flag on second LED */}
          <g transform="translate(660,300)"><LedArt color="#3E8E5A"></LedArt></g>
          <circle cx="653" cy="346" r="9" fill="none" stroke="#C0392B" strokeWidth="2.5"></circle>
          <circle cx="667" cy="338" r="9" fill="none" stroke="#C0392B" strokeWidth="2.5"></circle>
        </CircuitScene>
        <div style={{ position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)', background: '#2F2C26', color: '#F4EFE3', borderRadius: 9, padding: '7px 12px', fontSize: 11.5, fontFamily: t.monoFont }}>
          net GND · 3 connections · 0 Ω to board ground
        </div>
        <div style={{ position: 'absolute', right: 16, bottom: 16, background: '#FBEAE7', border: '1px solid #E2B4AC', color: '#9E3325', borderRadius: 10, padding: '8px 12px', fontSize: 11.5, fontWeight: 700 }}>
          ⚠ LED2 has 2 unconnected pins
        </div>
      </div>
    </div>
  );
}

/* ---------- hand wiring gesture ---------- */
function HandWiring() {
  const t = WIR_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, fontFamily: t.bodyFont, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '12px 16px 6px', fontSize: 13, fontWeight: 800, color: t.ink }}>Hand-wiring · drag <span style={{ color: t.inkSoft, fontWeight: 600 }}>or</span> click-click — same result</div>
      <div style={{ padding: '0 16px 6px', fontSize: 11, color: t.inkSoft }}>Mid-gesture: valid targets glow green, invalid pins dim. Releasing anywhere else cancels safely.</div>
      <div style={{ flex: 1, ...gridBg(t), position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircuitScene width={520} wires="none">
          {/* in-progress wire from D2 toward button */}
          <path d="M262,158 V120 H360 L408,250" fill="none" stroke={WIRE_COLORS.sig2} strokeWidth="4" strokeDasharray="8 7" strokeLinecap="round" opacity="0.85"></path>
          <circle cx="262" cy="158" r="7" fill={WIRE_COLORS.sig2}></circle>
          {/* cursor */}
          <circle cx="408" cy="250" r="11" fill="rgba(65,120,184,0.25)"></circle>
          <circle cx="408" cy="250" r="4" fill={WIRE_COLORS.sig2}></circle>
          {/* magnetic targets on button legs */}
          <circle cx="396" cy="286" r="10" fill="#8BE06B" opacity="0.45"></circle>
          <circle cx="396" cy="286" r="5" fill="#3E8E5A"></circle>
          <circle cx="464" cy="286" r="10" fill="#8BE06B" opacity="0.3"></circle>
        </CircuitScene>
        <div style={{ position: 'absolute', left: '58%', top: '38%', background: '#2F2C26', color: '#F4EFE3', borderRadius: 8, padding: '6px 11px', fontSize: 11, fontFamily: t.monoFont }}>
          D2 → … release on a glowing pin
        </div>
        <div style={{ position: 'absolute', left: 14, bottom: 14, display: 'flex', gap: 6 }}>
          {['drag from pin', 'click pin → click pin', 'Esc cancels'].map((s) => (
            <span key={s} style={{ fontSize: 10.5, fontFamily: t.monoFont, color: t.inkSoft, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 999, padding: '4px 10px' }}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- representation: realistic ↔ schematic ---------- */
function SchematicScene({ width = 470 }) {
  return (
    <svg viewBox="0 0 560 380" width={width} style={{ display: 'block' }}>
      <g fontFamily="'IBM Plex Mono', monospace" fontSize="11" fill="#2B2A24">
        <rect x="40" y="50" width="150" height="240" rx="4" fill="none" stroke="#2B2A24" strokeWidth="2"></rect>
        <text x="115" y="80" textAnchor="middle" fontWeight="700" fontSize="14">UNO</text>
        {[['D13', 100], ['D2', 150], ['5V', 200], ['GND', 250]].map(([l, y]) => (
          <g key={l}>
            <line x1="190" y1={y} x2="210" y2={y} stroke="#2B2A24" strokeWidth="2"></line>
            <text x="182" y={y + 4} textAnchor="end">{l}</text>
            <circle cx="210" cy={y} r="3" fill="#2B2A24"></circle>
          </g>
        ))}
        {/* D13 → R1 → LED1 → GND */}
        <line x1="210" y1="100" x2="262" y2="100" stroke="#2B2A24" strokeWidth="1.8"></line>
        <SchResistor x={302} y={100}></SchResistor>
        <text x="302" y="78" textAnchor="middle">R1 220Ω</text>
        <line x1="342" y1="100" x2="384" y2="100" stroke="#2B2A24" strokeWidth="1.8"></line>
        <SchLed x={410} y={100}></SchLed>
        <text x="410" y="140" textAnchor="middle">LED1</text>
        <line x1="436" y1="100" x2="490" y2="100" stroke="#2B2A24" strokeWidth="1.8"></line>
        <line x1="490" y1="100" x2="490" y2="190" stroke="#2B2A24" strokeWidth="1.8"></line>
        <SchGround x={490} y={190}></SchGround>
        {/* D2 → SW1 → 5V */}
        <line x1="210" y1="150" x2="490" y2="150" stroke="#2B2A24" strokeWidth="1.8"></line>
        <line x1="490" y1="150" x2="490" y2="170" stroke="#2B2A24" strokeWidth="0"></line>
        <line x1="490" y1="150" x2="520" y2="150" stroke="#2B2A24" strokeWidth="0"></line>
        <g transform="translate(520,150)"></g>
        <line x1="490" y1="150" x2="490" y2="150" stroke="#2B2A24"></line>
        <g transform="translate(520,225) rotate(90)"><SchButton x={0} y={0}></SchButton></g>
        <line x1="490" y1="150" x2="520" y2="150" stroke="#2B2A24" strokeWidth="1.8"></line>
        <line x1="520" y1="150" x2="520" y2="195" stroke="#2B2A24" strokeWidth="1.8"></line>
        <text x="546" y="228" textAnchor="start" transform="rotate(0)">SW1</text>
        <line x1="520" y1="255" x2="520" y2="300" stroke="#2B2A24" strokeWidth="1.8"></line>
        <line x1="520" y1="300" x2="240" y2="300" stroke="#2B2A24" strokeWidth="1.8"></line>
        <line x1="240" y1="300" x2="240" y2="200" stroke="#2B2A24" strokeWidth="1.8"></line>
        <line x1="240" y1="200" x2="210" y2="200" stroke="#2B2A24" strokeWidth="1.8"></line>
      </g>
    </svg>
  );
}

function RepresentationToggle() {
  const t = WIR_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, fontFamily: t.bodyFont, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: t.ink }}>One circuit, two synced views</div>
        <div style={{ display: 'flex', border: `1px solid ${t.panelBorder}`, borderRadius: 9, overflow: 'hidden', fontSize: 12, fontWeight: 700, marginLeft: 'auto' }}>
          <div style={{ padding: '6px 13px', background: t.accentSoft, color: t.ink }}>Realistic</div>
          <div style={{ padding: '6px 13px', color: t.inkSoft }}>Schematic</div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex' }}>
        <div style={{ flex: 1, ...gridBg(t), display: 'flex', alignItems: 'center', justifyContent: 'center', borderTop: `1px solid ${t.panelBorder}` }}>
          <CircuitScene width={430}></CircuitScene>
        </div>
        <div style={{ flex: 1, ...gridBg(THEMES.notebook), display: 'flex', alignItems: 'center', justifyContent: 'center', borderTop: `1px solid ${t.panelBorder}`, borderLeft: `1px dashed ${t.panelBorder}` }}>
          <SchematicScene width={440}></SchematicScene>
        </div>
      </div>
      <div style={{ padding: '10px 16px', fontSize: 11.5, color: t.inkSoft, borderTop: `1px solid ${t.panelBorder}` }}>
        Pin-accurate realistic view is the default for beginners; the schematic view is generated from the same netlist — selection and edits stay in sync (Fritzing-style, minus its pitfalls: nets are first-class, not drawings).
      </div>
    </div>
  );
}

function SectionWiring() {
  return (
    <React.Fragment>
      <DCSection id="iterations" title="7 · AI wiring — picking an iteration" subtitle="Your concept (A) is the front-runner: strongest option pre-selected as a ghost preview, ◀ ▶ to compare, one tap to confirm. B and C are the heavier/lighter alternatives.">
        <DCArtboard id="iter-cycle" label="A · Ghost preview + cycle (recommended-first)" width={1000} height={640}><IterCycle></IterCycle></DCArtboard>
        <DCArtboard id="iter-cards" label="B · Side-by-side compare (modal moment)" width={1000} height={640}><IterCards></IterCards></DCArtboard>
        <DCArtboard id="iter-strip" label="C · Docked thumbnail strip" width={1000} height={640}><IterStrip></IterStrip></DCArtboard>
      </DCSection>
      <DCSection id="conventions" title="8 · Real wiring conventions" subtitle="Grounded in how engineers actually wire: airwires → routed, fixed color code, net highlighting, no floating pins.">
        <DCArtboard id="conv-rats" label="A · Airwires → routed wires" width={980} height={520}><ConventionRatsnest></ConventionRatsnest></DCArtboard>
        <DCArtboard id="conv-rules" label="B · Color code · net glow · pin flags" width={980} height={520}><ConventionRules></ConventionRules></DCArtboard>
        <DCArtboard id="conv-hand" label="C · Hand-wiring gesture" width={980} height={520}><HandWiring></HandWiring></DCArtboard>
      </DCSection>
      <DCSection id="representation" title="9 · Canvas representation" subtitle="Realistic, pin-accurate parts by default; standard symbols one toggle away. Both views read the same underlying netlist — the key to AI wiring correctness.">
        <DCArtboard id="rep-toggle" label="Realistic ↔ Schematic (synced)" width={1100} height={560}><RepresentationToggle></RepresentationToggle></DCArtboard>
      </DCSection>
    </React.Fragment>
  );
}

Object.assign(window, { SectionWiring });
