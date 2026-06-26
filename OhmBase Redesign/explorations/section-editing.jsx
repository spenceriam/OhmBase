// section-editing.jsx — part editing, history, simulation, library, code route
// Depends on shared.jsx, section-themes.jsx, section-flows.jsx (FlChrome)

const ED_T = () => THEMES.maker;

/* ============ PART EDITING ============ */
function EditFloatingToolbar() {
  const t = ED_T();
  return (
    <div style={{ width: '100%', height: '100%', ...gridBg(t), position: 'relative', fontFamily: t.bodyFont, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="330 90 240 180" width={340}>
        <rect x="376" y="146" width="108" height="48" rx="8" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="6 5"></rect>
        <ResistorArt x={430} y={170}></ResistorArt>
      </svg>
      <div style={{ position: 'absolute', top: '23%', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 2, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 11, padding: 4, boxShadow: '0 6px 20px rgba(70,50,20,0.16)' }}>
        <div style={{ padding: '7px 12px', fontSize: 12.5, fontWeight: 800, color: t.ink, fontFamily: t.monoFont, background: t.accentSoft, borderRadius: 8 }}>220Ω ▾</div>
        {['undo', 'grid', 'x'].map((n, i) => (
          <div key={n} style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 2 ? '#C0392B' : t.inkSoft }}><Icon name={n} size={15}></Icon></div>
        ))}
      </div>
      <div style={{ position: 'absolute', bottom: 12, left: 14, fontSize: 11, color: t.inkSoft }}>rotate · duplicate · delete + the one value that matters, right at the part</div>
    </div>
  );
}

function EditValuePopover() {
  const t = ED_T();
  const vals = ['100Ω', '220Ω', '330Ω', '1kΩ', '10kΩ'];
  return (
    <div style={{ width: '100%', height: '100%', ...gridBg(t), position: 'relative', fontFamily: t.bodyFont, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg viewBox="330 60 240 220" width={320} style={{ marginTop: 90 }}>
        <ResistorArt x={430} y={230}></ResistorArt>
      </svg>
      <div style={{ position: 'absolute', top: 26, left: '50%', transform: 'translateX(-50%)', width: 280, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 13, boxShadow: '0 10px 30px rgba(70,50,20,0.18)', padding: 14 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: t.ink }}>R1 · Resistance</div>
        <div style={{ display: 'flex', gap: 5, marginTop: 9, flexWrap: 'wrap' }}>
          {vals.map((v) => (
            <span key={v} style={{ fontSize: 11.5, fontWeight: 700, fontFamily: t.monoFont, padding: '5px 10px', borderRadius: 8, background: v === '220Ω' ? t.accent : t.canvas, color: v === '220Ω' ? '#fff' : t.ink, border: `1px solid ${v === '220Ω' ? t.accent : t.panelBorder}` }}>{v}</span>
          ))}
        </div>
        <div style={{ marginTop: 11, fontSize: 11, color: t.inkSoft, background: t.accentSoft, borderRadius: 8, padding: '7px 10px', lineHeight: 1.45 }}>
          <b>Bands update live.</b> 220Ω keeps LED1 at ~14 mA — safely under its 20 mA rating.
        </div>
        <div style={{ position: 'absolute', bottom: -8, left: '50%', width: 14, height: 14, background: t.panel, borderRight: `1px solid ${t.panelBorder}`, borderBottom: `1px solid ${t.panelBorder}`, transform: 'translateX(-50%) rotate(45deg)' }}></div>
      </div>
      <div style={{ position: 'absolute', bottom: 12, left: 14, fontSize: 11, color: t.inkSoft }}>tap part → its key value, with a consequence explainer. No panel hunting.</div>
    </div>
  );
}

function EditInspector() {
  const t = ED_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, display: 'flex', fontFamily: t.bodyFont }}>
      <div style={{ flex: 1, ...gridBg(t), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="350 100 200 150" width={250}>
          <rect x="376" y="146" width="108" height="48" rx="8" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="6 5"></rect>
          <ResistorArt x={430} y={170}></ResistorArt>
        </svg>
      </div>
      <div style={{ width: 230, background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, padding: 14, display: 'flex', flexDirection: 'column', gap: 11 }}>
        <div style={{ fontFamily: t.headFont, fontSize: 13.5, fontWeight: 700, color: t.ink }}>Resistor · R1</div>
        {[['Resistance', '220 Ω'], ['Tolerance', '±5%'], ['Power', '1/4 W'], ['Net A', 'D13'], ['Net B', 'LED1 anode']].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: t.inkSoft }}>{k}</span>
            <span style={{ fontSize: 11.5, fontFamily: t.monoFont, color: t.ink, border: `1px solid ${t.panelBorder}`, borderRadius: 7, padding: '4px 8px' }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 'auto', fontSize: 10.5, color: t.inkSoft, lineHeight: 1.5 }}>Everything in one place — best for experts, heaviest for beginners. Could appear only when docked open.</div>
      </div>
    </div>
  );
}

/* ============ HISTORY ============ */
function HistoryTimeline() {
  const t = ED_T();
  const steps = [
    ['Now', 'AI · Added button + 2 wires', true],
    ['2m', 'You · Moved LED1', false],
    ['5m', 'AI · Wired LED blink circuit', false],
    ['6m', 'Created from prompt', false],
  ];
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, display: 'flex', fontFamily: t.bodyFont }}>
      <div style={{ flex: 1, ...gridBg(t), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircuitScene width={400}></CircuitScene>
      </div>
      <div style={{ width: 250, background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, padding: 14 }}>
        <div style={{ fontFamily: t.headFont, fontSize: 13.5, fontWeight: 700, color: t.ink, marginBottom: 12 }}>History</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {steps.map(([when, what, current], i) => (
            <div key={what} style={{ display: 'flex', gap: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 11, height: 11, borderRadius: 99, background: current ? t.accent : t.panel, border: `2.5px solid ${current ? t.accent : t.panelBorder}`, flexShrink: 0 }}></div>
                {i < steps.length - 1 && <div style={{ width: 2, flex: 1, background: t.panelBorder }}></div>}
              </div>
              <div style={{ paddingBottom: 16 }}>
                <div style={{ fontSize: 11.5, fontWeight: current ? 800 : 600, color: t.ink }}>{what}</div>
                <div style={{ fontSize: 10, color: t.inkSoft, fontFamily: t.monoFont, marginTop: 2 }}>{when}{!current && ' · click to jump back'}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10.5, color: t.inkSoft, lineHeight: 1.5 }}>Every AI action = one checkpoint. Jumping back never loses newer steps until you edit.</div>
      </div>
    </div>
  );
}

function HistoryRevertChip() {
  const t = ED_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: t.bodyFont, padding: 24 }}>
      <div style={{ width: 360 }}>
        <div style={{ fontSize: 12, lineHeight: 1.5, color: t.ink, padding: '10px 13px', background: t.canvas, border: `1px solid ${t.panelBorder}`, borderRadius: 13, borderTopLeftRadius: 4 }}>
          Done — <b>button on D2</b>, wired to 5V. 2 wires, 1 part added.
        </div>
        <div style={{ display: 'flex', gap: 7, marginTop: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#9E3325', border: '1px solid #E2B4AC', background: '#FBEAE7', borderRadius: 999, padding: '5px 12px' }}>↩ Revert this change</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: t.inkSoft, border: `1px solid ${t.panelBorder}`, borderRadius: 999, padding: '5px 12px' }}>Explain why</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: t.inkSoft, border: `1px solid ${t.panelBorder}`, borderRadius: 999, padding: '5px 12px' }}>Show what changed</span>
        </div>
      </div>
      <div style={{ width: 360, fontSize: 11, color: t.inkSoft, lineHeight: 1.55 }}>
        Each AI message carries its own undo. "Show what changed" flashes the added parts/wires on canvas. Pairs with simple Ctrl+Z for manual edits — AI work and hand work never tangle.
      </div>
    </div>
  );
}

/* ============ SIMULATION ============ */
function SimGlow() {
  const t = ED_T();
  return (
    <FlChrome title="Night-light circuit — running">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircuitScene width={560} sim showPinFlags></CircuitScene>
        </div>
        <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 10, background: '#2F4A38', color: '#DFF2E4', borderRadius: 999, padding: '8px 16px', boxShadow: '0 6px 20px rgba(40,70,50,0.3)' }}>
          <span style={{ width: 9, height: 9, borderRadius: 99, background: '#8BE06B' }}></span>
          <span style={{ fontSize: 12.5, fontWeight: 800 }}>Simulating</span>
          <span style={{ fontSize: 12, fontFamily: t.monoFont, opacity: 0.8 }}>00:04.2</span>
          <span style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.25)' }}></span>
          <Icon name="stop" size={13}></Icon>
          <span style={{ fontSize: 12, fontWeight: 700 }}>Stop</span>
        </div>
        <div style={{ position: 'absolute', bottom: 12, left: 14, fontSize: 11, color: t.inkSoft }}>parts behave live: LED glows, button is pressable, pin badges show HIGH/LOW</div>
      </div>
    </FlChrome>
  );
}

function SimInstruments() {
  const t = ED_T();
  const serial = ['LDR: 312  → dark', 'LED: fading up (38%)', 'LDR: 305  → dark', 'LED: fading up (52%)'];
  return (
    <FlChrome title="Night-light circuit — running">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 4 }}>
          <CircuitScene width={430} sim></CircuitScene>
        </div>
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 12, display: 'flex', gap: 10 }}>
          <div style={{ flex: 1.4, background: '#26241F', borderRadius: 12, padding: '10px 13px', fontFamily: t.monoFont }}>
            <div style={{ fontSize: 10, color: '#A89F8D', letterSpacing: 1, marginBottom: 6 }}>SERIAL MONITOR · 9600 baud</div>
            {serial.map((l, i) => <div key={i} style={{ fontSize: 11.5, color: i === serial.length - 1 ? '#8BE06B' : '#D8D2C2', lineHeight: 1.6 }}>{l}</div>)}
          </div>
          <div style={{ flex: 1, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 12, padding: '10px 13px' }}>
            <div style={{ fontSize: 10, color: t.inkSoft, letterSpacing: 1, fontWeight: 800, marginBottom: 6 }}>PINS</div>
            {[['D13', 'HIGH', '#3E8E5A'], ['D2', 'LOW', '#8A8174'], ['A0', '312', '#B0762B']].map(([p, v, c]) => (
              <div key={p} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: t.monoFont, fontSize: 11.5, lineHeight: 1.8 }}>
                <span style={{ color: t.ink }}>{p}</span><span style={{ color: c, fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </FlChrome>
  );
}

function SimProbe() {
  const t = ED_T();
  return (
    <FlChrome title="Night-light circuit — running">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircuitScene width={560} sim>
            <line x1="600" y1="60" x2="566" y2="150" stroke="#C0392B" strokeWidth="3" strokeLinecap="round"></line>
            <circle cx="566" cy="152" r="5" fill="#C0392B"></circle>
          </CircuitScene>
        </div>
        <div style={{ position: 'absolute', top: '12%', right: '14%', background: '#26241F', color: '#F4EFE3', borderRadius: 11, padding: '9px 13px', fontFamily: t.monoFont, boxShadow: '0 8px 22px rgba(0,0,0,0.25)' }}>
          <div style={{ fontSize: 9.5, color: '#A89F8D', letterSpacing: 1 }}>PROBE · LED1 anode</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#8BE06B' }}>1.98 V</div>
          <div style={{ fontSize: 10.5, color: '#D8D2C2' }}>13.7 mA through R1</div>
        </div>
        <div style={{ position: 'absolute', bottom: 12, left: 14, fontSize: 11, color: t.inkSoft }}>multimeter tool: hover any pin or wire for live volts/amps — no setup</div>
      </div>
    </FlChrome>
  );
}

/* ============ LIBRARY ============ */
const LIB_PARTS = [
  ['Boards', [['Arduino Uno R3', 'ATmega328P'], ['Arduino Nano', 'ATmega328P'], ['ESP32 DevKit', 'WROOM-32']]],
  ['Output', [['LED 5mm', 'red/green/blue'], ['RGB LED', 'common cathode'], ['Piezo buzzer', 'passive'], ['SG90 servo', '180°'], ['16×2 LCD', 'HD44780']]],
  ['Input', [['Push button', 'tactile 6mm'], ['Potentiometer', '10 kΩ'], ['HC-SR04', 'ultrasonic']]],
  ['Sensors', [['LDR', 'photoresistor'], ['TMP36', 'temperature'], ['DHT11', 'temp + humidity']]],
];
function LibraryPanel() {
  const t = ED_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.panel, fontFamily: t.bodyFont, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 10px', border: `1px solid ${t.panelBorder}`, borderRadius: 10, color: t.inkSoft, fontSize: 12.5 }}>
        <Icon name="search" size={15}></Icon>Search real parts — try "servo"…
      </div>
      {LIB_PARTS.map(([cat, parts]) => (
        <div key={cat}>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: t.inkSoft, letterSpacing: 0.8, margin: '4px 0 6px' }}>{cat.toUpperCase()}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {parts.map(([n, sub]) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '6px 9px', border: `1px solid ${t.panelBorder}`, borderRadius: 9, background: t.canvas }}>
                <div style={{ width: 26, height: 26, borderRadius: 7, background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.accent }}><Icon name="chip" size={14}></Icon></div>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: t.ink }}>{n}</div>
                  <div style={{ fontSize: 9.5, color: t.inkSoft, fontFamily: t.monoFont }}>{sub}</div>
                </div>
                <span style={{ marginLeft: 'auto', color: t.panelBorder }}><Icon name="chevR" size={12}></Icon></span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function PartDetailCard() {
  const t = ED_T();
  return (
    <div style={{ width: '100%', height: '100%', background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: t.bodyFont }}>
      <div style={{ width: 330, background: t.panel, border: `1px solid ${t.panelBorder}`, borderRadius: 15, boxShadow: '0 14px 38px rgba(70,50,20,0.15)', overflow: 'hidden' }}>
        <div style={{ height: 96, background: t.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg viewBox="-28 -28 56 70" width={62}><PotArt></PotArt></svg>
        </div>
        <div style={{ padding: 16 }}>
          <div style={{ fontFamily: t.headFont, fontSize: 15, fontWeight: 700, color: t.ink }}>Potentiometer · 10 kΩ</div>
          <div style={{ fontSize: 11.5, color: t.inkSoft, lineHeight: 1.5, marginTop: 5 }}>A knob that varies resistance. Read it with an analog pin to control brightness, volume, speed…</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10, fontFamily: t.monoFont, fontSize: 10.5 }}>
            {[['pin 1', 'GND'], ['pin 2', 'signal → A0'], ['pin 3', '5V']].map(([p, v]) => (
              <div key={p} style={{ flex: 1, border: `1px solid ${t.panelBorder}`, borderRadius: 8, padding: '6px 7px', textAlign: 'center' }}>
                <div style={{ color: t.inkSoft, fontSize: 9 }}>{p}</div><div style={{ color: t.ink, fontWeight: 700 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, fontSize: 11, color: t.inkSoft }}>Used in: <b style={{ color: t.accent }}>Knob dimmer</b> · <b style={{ color: t.accent }}>Servo knob</b></div>
          <div style={{ marginTop: 12, height: 36, borderRadius: 9, background: t.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>Add to canvas</div>
        </div>
      </div>
    </div>
  );
}

/* ============ CODE ROUTE ============ */
function CodePanel() {
  const t = ED_T();
  const code = [
    ['c', '// generated with the circuit — always in sync'],
    ['k', 'const int LED_PIN = 13;   // → LED1 via R1'],
    ['k', 'const int BTN_PIN = 2;    // → SW1'],
    ['', ''],
    ['f', 'void setup() {'],
    ['h', '  pinMode(LED_PIN, OUTPUT);'],
    ['n', '  pinMode(BTN_PIN, INPUT_PULLUP);'],
    ['f', '}'],
    ['', ''],
    ['f', 'void loop() {'],
    ['n', '  bool pressed = digitalRead(BTN_PIN) == LOW;'],
    ['n', '  digitalWrite(LED_PIN, pressed);'],
    ['f', '}'],
  ];
  const colors = { c: '#A89F8D', k: '#D8A04C', f: '#9DB8E8', h: '#8BE06B', n: '#D8D2C2', '': '' };
  return (
    <FlChrome title="Night-light circuit">
      <div style={{ flex: 1, position: 'relative', ...gridBg(t) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircuitScene width={470}>
            <path d="M145,156 V96 H340 V170 H385" fill="none" stroke="#8BE06B" strokeWidth="11" opacity="0.35" strokeLinecap="round"></path>
          </CircuitScene>
        </div>
      </div>
      <div style={{ width: 380, background: '#26241F', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid #3A372F' }}>
          <span style={{ fontFamily: t.monoFont, fontSize: 12, color: '#F4EFE3', fontWeight: 700 }}>sketch.ino</span>
          <span style={{ marginLeft: 8, fontSize: 10, fontFamily: t.monoFont, color: '#A89F8D' }}>matches circuit ✓</span>
          <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 800, color: '#26241F', background: '#8BE06B', borderRadius: 7, padding: '4px 10px' }}>Copy for Arduino IDE</span>
        </div>
        <div style={{ padding: '12px 16px', fontFamily: t.monoFont, fontSize: 11.5, lineHeight: 1.75 }}>
          {code.map(([k, l], i) => (
            <div key={i} style={{ color: colors[k] || '#D8D2C2', background: k === 'h' ? 'rgba(139,224,107,0.12)' : 'transparent', borderRadius: 4, paddingLeft: 4 }}>{l || '\u00A0'}</div>
          ))}
        </div>
        <div style={{ marginTop: 'auto', padding: '10px 14px', fontSize: 10.5, color: '#A89F8D', lineHeight: 1.5, borderTop: '1px solid #3A372F' }}>
          Hover a line ↔ its net glows on canvas. Change a pin in either place — both update. This is the "programming route": what you build here works on the real bench.
        </div>
      </div>
    </FlChrome>
  );
}

function SectionEditing() {
  return (
    <React.Fragment>
      <DCSection id="editing" title="10 · Editing a part" subtitle="Three depths of the same task. A+B can coexist (toolbar for actions, popover for values); C adds an expert panel.">
        <DCArtboard id="edit-toolbar" label="A · Floating mini-toolbar" width={620} height={420}><EditFloatingToolbar></EditFloatingToolbar></DCArtboard>
        <DCArtboard id="edit-popover" label="B · Tap-for-value popover" width={620} height={420}><EditValuePopover></EditValuePopover></DCArtboard>
        <DCArtboard id="edit-inspector" label="C · Persistent inspector" width={620} height={420}><EditInspector></EditInspector></DCArtboard>
      </DCSection>
      <DCSection id="history" title="11 · Undo & history" subtitle="AI actions need their own, visible undo. Timeline (A) and per-message revert (B) can ship together.">
        <DCArtboard id="hist-timeline" label="A · Checkpoint timeline" width={700} height={440}><HistoryTimeline></HistoryTimeline></DCArtboard>
        <DCArtboard id="hist-chip" label="B · Revert chip on AI messages" width={520} height={440}><HistoryRevertChip></HistoryRevertChip></DCArtboard>
      </DCSection>
      <DCSection id="sim" title="12 · Simulation surface" subtitle="Three layers of depth — glow for beginners, instruments for learners, probe for tinkerers. All mock data; designed so any visual-capable model can drive them later.">
        <DCArtboard id="sim-glow" label="A · Live canvas + pin badges" width={940} height={600}><SimGlow></SimGlow></DCArtboard>
        <DCArtboard id="sim-instr" label="B · Serial monitor + pin dock" width={940} height={600}><SimInstruments></SimInstruments></DCArtboard>
        <DCArtboard id="sim-probe" label="C · Multimeter probe" width={940} height={600}><SimProbe></SimProbe></DCArtboard>
      </DCSection>
      <DCSection id="library" title="13 · Real-parts library" subtitle="Bigger library of real, common components — every part has true pinouts, ratings and template links. Scoped to common starter projects first.">
        <DCArtboard id="lib-panel" label="A · Library panel (24 real parts)" width={300} height={760}><LibraryPanel></LibraryPanel></DCArtboard>
        <DCArtboard id="lib-detail" label="B · Part card (pinout + uses)" width={460} height={500}><PartDetailCard></PartDetailCard></DCArtboard>
      </DCSection>
      <DCSection id="code" title="14 · The programming route" subtitle="Circuit and sketch are two views of one project. Code is generated with the wiring, stays in sync, and is copy-ready for the real Arduino IDE.">
        <DCArtboard id="code-panel" label="Synced code panel" width={1060} height={620}><CodePanel></CodePanel></DCArtboard>
      </DCSection>
    </React.Fragment>
  );
}

Object.assign(window, { SectionEditing });
