// proto-app.jsx — app state, scripted AI journey, screen composition
// Depends on all other proto-*.jsx files

const SETTINGS_KEY = 'ohmbase_proto_settings_v1';
const DEFAULT_SETTINGS = {
  accent: 'terracotta', persona: 'plain', aiMode: 'docked', uiFont: 'hanken',
  pinLabels: true, airwires: false, simSerial: false, simProbe: false,
};
const PERSONA_NAMES = { concise: 'Concise', plain: 'Plain English', technical: 'Technical', teacher: 'Teacher' };

/* persona-flavored copy for the scripted generation */
function genDoneMsg(persona) {
  switch (persona) {
    case 'concise': return 'Wired <b>Button → LED</b>. 4 parts, 5 connections. Rule check ✓.';
    case 'technical': return '<b>Netlist applied:</b> D13→R1(220Ω)→LED1→GND · SW1: D2 (INPUT_PULLUP, active-LOW) + GND. ERC: 0 errors, 0 warnings.';
    case 'teacher': return 'Here\u2019s our circuit! The Uno\u2019s pin <b>D13</b> pushes current through <b>R1</b> — the resistor is like a narrow doorway that keeps the LED safe — then through <b>LED1</b> and back to ground. The button connects <b>D2</b> to ground; the code notices and switches the LED on. Try Simulate and tap the button!';
    default: return 'Done — <b>Button → LED</b> is wired. The button connects <b>D2 to ground</b>; the Uno\u2019s internal pull-up keeps the pin steady, so no extra resistor is needed. <b>R1 (220 Ω)</b> protects the LED. Press Simulate and tap the button — or ask me to <b>“add a buzzer”</b>.';
  }
}
function buzzerDoneMsg(persona) {
  switch (persona) {
    case 'concise': return 'Added <b>BZ1 on D8</b>. 2 wires. tone() at 880 Hz while pressed.';
    case 'technical': return '<b>Diff applied:</b> BZ1 (passive piezo) → D8 + GND. tone(BUZZ_PIN, 880) on press, noTone() on release. ERC ✓.';
    case 'teacher': return 'The buzzer has two legs: one listens to pin <b>D8</b>, the other goes to ground. When you press the button, the code makes D8 vibrate 880 times a second — that\u2019s the beep! Run Simulate and hold the button.';
    default: return 'Added <b>BZ1 (piezo buzzer) on D8</b> with a ground return. The sketch now plays an 880 Hz tone while the button is held — check the Code panel, the lines with <b>tone()</b> are new.';
  }
}
function valueChangeMsg(persona, k, v) {
  if (k === 'rValue') {
    const mA = ledCurrent(v);
    if (persona === 'concise') return `R1 → ${v}. LED current ~${mA} mA.`;
    if (persona === 'technical') return `R1 set to ${v}. I_LED = (5.0 − 2.0) / R ≈ ${mA} mA. ${mA > 20 ? '⚠ exceeds 20 mA rating.' : 'Within rating.'}`;
    if (persona === 'teacher') return `You changed R1 to <b>${v}</b>. ${mA > 20 ? 'Careful — that lets too much current through (the LED could burn out)!' : `That lets about ${mA} mA flow — the LED stays happy (it can take up to 20).`}`;
    return `R1 is now <b>${v}</b> — LED1 gets ~${mA} mA${mA > 20 ? ', which is over its 20 mA rating. I\u2019d go back to 220 Ω.' : ', comfortably under its 20 mA rating.'}`;
  }
  return `LED1 is now <b>${v.toLowerCase()}</b>. Wiring unchanged.`;
}
function replyFor(persona, text) {
  const q = text.toLowerCase();
  if (q.includes('why') && q.includes('resistor')) {
    if (persona === 'technical') return 'R1 limits I_LED: (V_supply − V_f) / R = (5.0 − 2.0) / 220 ≈ 13.6 mA < I_max 20 mA.';
    return 'Without R1, the LED would draw far more than its 20 mA limit and burn out. 220 Ω holds it to about 13.6 mA — bright, but safe.';
  }
  if (q.includes('buzzer') || q.includes('add')) {
    return 'In the full product I\u2019d propose that as a new wiring iteration for your approval — part placement, netlist, rule check, then ghost preview. (This prototype scripts only the Button → LED journey.)';
  }
  return 'Good question — in the full product I\u2019d answer from the actual netlist and part datasheets. This prototype scripts the Button → LED journey; try asking “why the resistor?”, editing parts, or running Simulate.';
}

function App() {
  const [settings, setSettings] = React.useState(() => {
    try { const s = JSON.parse(localStorage.getItem(SETTINGS_KEY)); if (s) return { ...DEFAULT_SETTINGS, ...s }; } catch (e) {}
    return DEFAULT_SETTINGS;
  });
  const t = makeTheme(settings.accent, settings.uiFont);
  const saveSettings = (s) => { setSettings(s); localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); };

  const [screen, setScreen] = React.useState('marketing'); // marketing | landing | editor
  const [phase, setPhase] = React.useState('empty');     // empty | generating | picking | built
  const [projectName, setProjectName] = React.useState('Untitled circuit');
  const [view, setView] = React.useState('wiring');
  const [route, setRoute] = React.useState('A');
  const [rValue, setRValue] = React.useState('220 Ω');
  const [ledColor, setLedColor] = React.useState('Red');
  const [chat, setChat] = React.useState([]);
  const [busy, setBusy] = React.useState(false);
  const [checkpoints, setCheckpoints] = React.useState([]);
  const [previewCp, setPreviewCp] = React.useState(null);
  const [sim, setSim] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [simSec, setSimSec] = React.useState(0);
  const [serialLines, setSerialLines] = React.useState([]);
  const [selected, setSelected] = React.useState(null);
  const [popover, setPopover] = React.useState(null); // {part,x,y}
  const [highlightNet, setHighlightNet] = React.useState(null);
  const [codeOpen, setCodeOpen] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [flash, setFlash] = React.useState(false);
  const [buzzer, setBuzzer] = React.useState('none'); // none | ghost | built
  const [zoom, setZoom] = React.useState(1);
  const [looseParts, setLooseParts] = React.useState([]);
  const [placeCount, setPlaceCount] = React.useState(0); // staged part reveal during generation
  const [wiredMode, setWiredMode] = React.useState('ai'); // ai | manual (manual = parts placed, unwired)
  const lastAIAction = React.useRef(null); // 'generate' | 'buzzer'
  const canvasRef = React.useRef(null);
  const timers = React.useRef([]);

  const stamp = () => new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const addCheckpoint = (label, snap) => setCheckpoints((c) => [...c, { id: Date.now() + Math.random(), label, stamp: stamp(), snap }]);
  const pushChat = (m) => setChat((c) => [...c, m]);
  const later = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* ---- scripted generation: understand → place parts (visible) → wiring choices ---- */
  const markDone = () => setChat((c) => c.map((m, i) => i === c.length - 1 ? { ...m, ok: true } : m));
  const runGeneration = (promptText) => {
    setBusy(true); setPhase('placing'); setPlaceCount(0); setBuzzer('none'); setWiredMode('ai'); setChat([]);
    pushChat({ who: 'me', html: promptText });
    later(350, () => pushChat({ who: 'sys', text: 'Understanding your idea — 4 parts needed', ok: false }));
    later(1050, markDone);
    // place parts one at a time, visibly
    later(1150, () => pushChat({ who: 'sys', text: 'Placing parts on the canvas…', ok: false }));
    later(1300, () => setPlaceCount(1));
    later(1650, () => setPlaceCount(2));
    later(2000, () => setPlaceCount(3));
    later(2350, () => setPlaceCount(4));
    later(2550, markDone);
    later(2650, () => pushChat({ who: 'sys', text: 'Rule check — LED protected, no floating pins', ok: false }));
    later(3300, markDone);
    later(3400, () => pushChat({ who: 'sys', text: 'Routing — 3 wiring options ready', ok: false }));
    later(4050, () => {
      markDone();
      setPhase('picking'); setPlaceCount(0); setRoute('A'); setBusy(false);
      pushChat({ who: 'ai', html: 'Parts are placed. Here are <b>3 ways to wire them</b> — the recommended layout is previewed on the canvas. Use ◀ ▶ or the thumbnails to compare, then <b>Use this wiring</b> — or pick <b>Wire it myself</b> to connect the pins by hand.' });
    });
  };

  const startProject = (promptText, existing, name) => {
    setScreen('editor'); setSim(false); setSelected(null); setPopover(null); setCodeOpen(false); setHistoryOpen(false);
    setBuzzer('none'); setLooseParts([]); setZoom(1); lastAIAction.current = null;
    if (existing) {
      setProjectName(existing.name); setPhase('built'); setRoute(existing.route || 'A');
      setRValue('220 Ω'); setLedColor('Red');
      lastAIAction.current = 'generate';
      setChat([{ who: 'ai', html: `Opened <b>${existing.name}</b>. Ask me anything about it, make a change — or try <b>“add a buzzer”</b>.` }]);
      setCheckpoints([{ id: 1, label: 'AI · Wired Button → LED — 5 connections', stamp: existing.modified || stamp(), snap: { route: existing.route || 'A', rValue: '220 Ω', ledColor: 'Red', buzzer: 'none' } }]);
    } else if (promptText === 'Blank canvas') {
      setProjectName(name || 'Untitled circuit'); setPhase('empty'); setChat([]); setCheckpoints([]);
    } else {
      setProjectName(name || 'Button → LED'); setCheckpoints([]);
      runGeneration(promptText);
    }
  };

  const confirmWiring = () => {
    setPhase('built'); setWiredMode('ai');
    lastAIAction.current = 'generate';
    addCheckpoint(`AI · Wired Button → LED (option ${route})`, { route, rValue, ledColor, buzzer: 'none', wiredMode: 'ai' });
    pushChat({ who: 'ai', html: genDoneMsg(settings.persona), chips: ['revert', 'show'] });
  };
  const wireItMyself = () => {
    setPhase('built'); setWiredMode('manual');
    lastAIAction.current = 'manual';
    addCheckpoint('Parts placed — wiring by hand', { route, rValue, ledColor, buzzer: 'none', wiredMode: 'manual' });
    pushChat({ who: 'ai', html: 'All yours — the parts are placed and <b>left unwired</b>. Unconnected pins are flagged in red; connect them by hand, or just say <b>“wire it up”</b> and I\u2019ll take over.' });
  };

  /* ---- scripted edit: add a buzzer ---- */
  const runBuzzerEdit = (text) => {
    setBusy(true);
    pushChat({ who: 'me', html: text });
    later(300, () => pushChat({ who: 'sys', text: 'Netlist diff — 1 part, 2 connections', ok: false }));
    later(1000, () => setChat((c) => c.map((m, i) => i === c.length - 1 ? { ...m, ok: true } : m)));
    later(1050, () => pushChat({ who: 'sys', text: 'Rule check — D8 free, passive buzzer OK', ok: false }));
    later(1750, () => setChat((c) => c.map((m, i) => i === c.length - 1 ? { ...m, ok: true } : m)));
    later(1800, () => {
      setBuzzer('ghost'); setBusy(false);
      pushChat({ who: 'ai', html: 'Here\u2019s the proposed change — dashed on the canvas: <b>BZ1 piezo buzzer on D8</b> plus a ground return. Nothing\u2019s applied until you confirm.' });
    });
  };
  const confirmBuzzer = () => {
    setBuzzer('built');
    lastAIAction.current = 'buzzer';
    addCheckpoint('AI · Added buzzer on D8', { route, rValue, ledColor, buzzer: 'built' });
    pushChat({ who: 'ai', html: buzzerDoneMsg(settings.persona), chips: ['revert', 'show'] });
  };
  const discardBuzzer = () => {
    setBuzzer('none');
    pushChat({ who: 'ai', html: 'Discarded — the buzzer was never applied. The circuit is unchanged.' });
  };

  const revertLast = () => {
    if (lastAIAction.current === 'buzzer') {
      setBuzzer('none'); lastAIAction.current = 'generate';
      addCheckpoint('You · Reverted “Added buzzer on D8”', { route, rValue, ledColor, buzzer: 'none' });
      pushChat({ who: 'ai', html: 'Reverted — BZ1 and its wires are gone. The original circuit is untouched.' });
      return;
    }
    setPhase('empty'); setCheckpoints([]); setSim(false); setBuzzer('none'); lastAIAction.current = null;
    pushChat({ who: 'ai', html: 'Reverted — parts and wires removed. Your canvas is back to before that change.' });
  };
  const showChange = () => {
    setFlash(true); setTimeout(() => setFlash(false), 1600);
  };

  const onSend = (text) => {
    if (phase === 'empty') { runGeneration(text); return; }
    if (phase === 'built' && wiredMode === 'manual' && /wire/i.test(text)) {
      pushChat({ who: 'me', html: text });
      setPhase('picking'); setWiredMode('ai'); setRoute('A');
      later(500, () => pushChat({ who: 'ai', html: 'On it — here are <b>3 wiring options</b> again. Pick one, or go back to wiring by hand.' }));
      return;
    }
    if (phase === 'built' && wiredMode === 'ai' && buzzer === 'none' && /buzz/i.test(text)) { runBuzzerEdit(text); return; }
    pushChat({ who: 'me', html: text });
    setBusy(true);
    later(700, () => { pushChat({ who: 'ai', html: replyFor(settings.persona, text) }); setBusy(false); });
  };

  const setPartValue = (k, v) => {
    if (k === 'rValue') { setRValue(v); addCheckpoint(`You · R1 → ${v}`, { route, rValue: v, ledColor, buzzer }); }
    else { setLedColor(v); addCheckpoint(`You · LED1 → ${v}`, { route, rValue, ledColor: v, buzzer }); }
    pushChat({ who: 'ai', html: valueChangeMsg(settings.persona, k, v) });
  };

  /* ---- undo (steps back one checkpoint) ---- */
  const canUndo = phase === 'built' && checkpoints.length > 1 && !sim;
  const undoLast = () => {
    if (!canUndo) return;
    const prev = checkpoints[checkpoints.length - 2];
    setRoute(prev.snap.route); setRValue(prev.snap.rValue); setLedColor(prev.snap.ledColor); setBuzzer(prev.snap.buzzer || 'none'); setWiredMode(prev.snap.wiredMode || 'ai');
    setCheckpoints((c) => c.slice(0, -1));
  };

  /* ---- drag & drop from library ---- */
  const onCanvasDrop = (e) => {
    e.preventDefault();
    let data = null;
    try { data = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (err) { return; }
    if (!data || !data.id) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (data.id === 'buzzer' && phase === 'built' && buzzer === 'none') {
      runBuzzerEdit('Add a piezo buzzer (dragged from library)');
      return;
    }
    const key = Date.now() + Math.random();
    setLooseParts((ps) => [...ps, { key, lib: data.id, name: data.name, x, y }]);
    pushChat({ who: 'ai', html: `Placed <b>${data.name}</b> on the canvas — unwired for now. In the full product I\u2019d propose connections next. (Tip: drag the <b>Piezo buzzer</b> onto a built circuit, or type “add a buzzer”.)` });
  };
  const moveLoose = (key, x, y) => setLooseParts((ps) => ps.map((p) => p.key === key ? { ...p, x, y } : p));
  const removeLoose = (key) => setLooseParts((ps) => ps.filter((p) => p.key !== key));

  /* ---- simulation ---- */
  React.useEffect(() => {
    if (!sim) { setSimSec(0); setSerialLines([]); setPressed(false); return; }
    setSerialLines(['-- simulation started --', 'BTN: released → LED off']);
    const iv = setInterval(() => setSimSec((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [sim]);
  const tapButton = () => {
    setPressed((p) => {
      const np = !p;
      const bz = buzzer === 'built' ? (np ? ' · BZ1 880 Hz' : ' · BZ1 off') : '';
      setSerialLines((l) => [...l.slice(-30), (np ? 'BTN: pressed  → LED on' : 'BTN: released → LED off') + bz]);
      return np;
    });
  };
  const fmtSec = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`.slice(3);

  /* ---- canvas click handlers ---- */
  const onPartClick = (id, x, y) => {
    if (phase !== 'built' || sim) return;
    setSelected(id); setHighlightNet(null); setPopover({ part: id, x, y });
  };
  const onNetClick = (id) => { setSelected(null); setPopover(null); setHighlightNet((h) => h === id ? null : id); };
  const clearSel = () => { setSelected(null); setPopover(null); setHighlightNet(null); };

  const restoreCp = (c) => {
    setRoute(c.snap.route); setRValue(c.snap.rValue); setLedColor(c.snap.ledColor); setBuzzer(c.snap.buzzer || 'none'); setWiredMode(c.snap.wiredMode || 'ai'); setPreviewCp(null);
    addCheckpoint(`You · Restored "${c.label}"`, { ...c.snap });
    pushChat({ who: 'ai', html: `Restored the canvas to <b>${c.stamp}</b>.` });
  };

  const gridStyle = {
    backgroundImage: 'radial-gradient(rgba(110,95,70,0.18) 1.2px, transparent 1.2px)',
    backgroundSize: '22px 22px', backgroundColor: t.canvas,
  };
  const netInfo = highlightNet === 'buzz' ? BUZZ_NET : NETS.find((n) => n.id === highlightNet);

  /* ================= render ================= */
  if (screen === 'marketing') {
    return <MarketingPage t={t} onGetStarted={() => setScreen('landing')}></MarketingPage>;
  }
  if (screen === 'landing') {
    return <LandingScreen t={t} settings={settings} onStart={startProject} onSettingsChange={saveSettings} onHome={() => setScreen('marketing')}></LandingScreen>;
  }

  const showCircuit = phase === 'picking' || phase === 'built' || phase === 'placing';
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', background: t.bg, overflow: 'hidden' }}>
      <TopBar t={t} projectName={projectName} onRename={setProjectName} view={view} onView={setView}
        sim={sim} onSim={() => { setSim(!sim); clearSel(); }} phase={phase}
        onUndo={undoLast} canUndo={canUndo}
        onCode={() => { setCodeOpen(!codeOpen); setHistoryOpen(false); }}
        onHistory={() => { setHistoryOpen(!historyOpen); setCodeOpen(false); }}
        onSettings={() => setSettingsOpen(true)} onHome={() => setScreen('landing')}
        codeOpen={codeOpen} historyOpen={historyOpen}></TopBar>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <LibraryPanelProto t={t} collapsed={false} onToggle={() => {}}></LibraryPanelProto>

        {/* canvas */}
        <div ref={canvasRef} onClick={clearSel} onDragOver={(e) => e.preventDefault()} onDrop={onCanvasDrop} style={{ flex: 1, position: 'relative', minWidth: 0, ...gridStyle, overflow: 'hidden' }}>
          {phase === 'empty' && <EmptyHint t={t}></EmptyHint>}
          {showCircuit && view === 'wiring' && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 20px 70px' }} className={flash ? 'ob-flash' : ''}>
            <div style={{ width: zoom > 1 ? `${680 * zoom}px` : `min(${680 * zoom}px, 96%)`, flexShrink: 0 }}>
              <CircuitView t={t} phase={phase} sim={sim} pressed={pressed} route={route}
                selected={selected} highlightNet={highlightNet}
                rValue={rValue} ledColor={ledColor} buzzer={buzzer}
                placing={phase === 'placing' ? placeCount : null} hideWires={wiredMode === 'manual'}
                onPartClick={onPartClick} onNetClick={onNetClick} onButtonTap={tapButton}
                showAirwires={settings.airwires && phase === 'built'} pinLabels={settings.pinLabels}
                width="100%"
                ghostState={previewCp ? previewCp.snap : null}></CircuitView>
            </div>
            </div>
          )}
          {showCircuit && view === 'schematic' && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FBF7EC' }}>
              <SchematicView t={t} width={560} rValue={rValue} ledColor={ledColor} buzzer={buzzer === 'built'}></SchematicView>
            </div>
          )}

          {/* net tooltip */}
          {netInfo && view === 'wiring' && (
            <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', background: '#2F2C26', color: '#F4EFE3', padding: '7px 13px', fontSize: 11.5, fontFamily: t.mono, zIndex: 16 }}>
              net {netInfo.label} · {netInfo.sub}
            </div>
          )}
          {/* checkpoint preview banner */}
          {previewCp && (
            <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', background: t.accent, color: '#fff', padding: '7px 13px', fontSize: 11.5, fontWeight: 700, fontFamily: t.body, zIndex: 17 }}>
              Previewing · {previewCp.stamp} — click Restore to go back
            </div>
          )}

          {phase === 'picking' && <IterationStrip t={t} selected={route} onSelect={setRoute} onConfirm={confirmWiring} onManual={wireItMyself}></IterationStrip>}
          {phase === 'placing' && (
            <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 9, background: t.panel, border: `1px solid ${t.panelBorder}`, padding: '7px 14px', boxShadow: t.shadow, zIndex: 16 }}>
              <span className="ob-spin" style={{ width: 13, height: 13, border: `2px solid ${t.panelBorder}`, borderTopColor: t.accent, borderRadius: '50%', display: 'inline-block' }}></span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: t.ink, fontFamily: t.body }}>Placing parts… {Math.min(placeCount, 4)} of 4</span>
            </div>
          )}
          {phase === 'built' && wiredMode === 'manual' && !sim && (
            <div style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 9, background: '#FBF1E7', border: `1px solid ${t.accent}`, padding: '7px 14px', zIndex: 16, fontFamily: t.body }}>
              <span style={{ color: t.accent, display: 'inline-flex' }}><PIcon name="wire" size={14}></PIcon></span>
              <span style={{ fontSize: 12, color: t.ink }}>Manual wiring — drag from a flagged pin to connect, or say <b>“wire it up”</b> for AI help</span>
            </div>
          )}
          {buzzer === 'ghost' && (
            <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 14, display: 'flex', alignItems: 'center', gap: 12, background: t.panel, border: `1px solid ${t.panelBorder}`, padding: '12px 14px', boxShadow: t.shadowBig, zIndex: 20, fontFamily: t.body }}>
              <div style={{ lineHeight: 1.3 }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: t.ink }}>Add BZ1 · piezo buzzer on D8</div>
                <div style={{ fontSize: 11, color: t.inkSoft }}>1 part · 2 wires · rule check ✓ · your wiring untouched</div>
              </div>
              <button onClick={confirmBuzzer} style={{ height: 34, padding: '0 16px', background: t.accent, color: '#fff', border: 'none', fontFamily: t.body, fontSize: 12.5, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}><PIcon name="check" size={13}></PIcon>Add it</button>
              <button onClick={discardBuzzer} style={{ height: 34, padding: '0 12px', background: 'transparent', color: t.inkSoft, border: `1px solid ${t.panelBorder}`, fontFamily: t.body, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Discard</button>
            </div>
          )}
          {sim && <SimBanner t={t} seconds={fmtSec(simSec)} onStop={() => setSim(false)}></SimBanner>}
          {sim && settings.simSerial && <SerialMonitor t={t} lines={serialLines}></SerialMonitor>}
          {sim && settings.simProbe && <ProbeTip t={t} pressed={pressed}></ProbeTip>}

          {popover && !sim && (
            <PartPopover t={t} part={popover.part} x={popover.x} y={popover.y}
              rValue={rValue} ledColor={ledColor} onSet={setPartValue}
              onClose={clearSel} containerW={canvasRef.current ? canvasRef.current.clientWidth : 800}></PartPopover>
          )}

          {looseParts.map((p) => <LoosePart key={p.key} t={t} p={p} onMove={moveLoose} onRemove={removeLoose}></LoosePart>)}

          {/* zoom controls */}
          <div style={{ position: 'absolute', left: 12, top: 12, display: 'flex', flexDirection: 'column', background: t.panel, border: `1px solid ${t.panelBorder}`, color: t.inkSoft, zIndex: 10 }}>
            <div onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2))); }} style={{ padding: 7, cursor: 'pointer', opacity: zoom >= 2 ? 0.35 : 1 }}><PIcon name="plus" size={14}></PIcon></div>
            <div onClick={(e) => { e.stopPropagation(); setZoom(1); }} title="Reset zoom" style={{ padding: '3px 7px', fontSize: 10.5, fontFamily: t.mono, textAlign: 'center', color: t.ink, borderTop: `1px solid ${t.panelBorder}`, borderBottom: `1px solid ${t.panelBorder}`, cursor: 'pointer' }}>{Math.round(zoom * 100)}%</div>
            <div onClick={(e) => { e.stopPropagation(); setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2))); }} style={{ padding: 7, cursor: 'pointer', opacity: zoom <= 0.5 ? 0.35 : 1 }}><PIcon name="minus" size={14}></PIcon></div>
          </div>
        </div>

        {historyOpen && <HistoryPanel t={t} checkpoints={checkpoints} onClose={() => setHistoryOpen(false)} onPreview={setPreviewCp} onRestore={restoreCp}></HistoryPanel>}
        {codeOpen && phase === 'built' && <CodePanel t={t} rValue={rValue} ledColor={ledColor} buzzer={buzzer === 'built'} onClose={() => setCodeOpen(false)} onLineHover={setHighlightNet} hoverLine={highlightNet}></CodePanel>}
        {settings.aiMode === 'docked' && <AIPanel t={t} chat={chat} onSend={onSend} onRevert={revertLast} onShowChange={showChange} persona={PERSONA_NAMES[settings.persona]} busy={busy}></AIPanel>}
      </div>

      {settings.aiMode === 'floating' && <FloatingAI t={t} chat={chat} onSend={onSend} onRevert={revertLast} onShowChange={showChange} persona={PERSONA_NAMES[settings.persona]} busy={busy}></FloatingAI>}
      {settingsOpen && <SettingsModal t={t} settings={settings} onChange={saveSettings} onClose={() => setSettingsOpen(false)}></SettingsModal>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App></App>);
