import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applyDiff, removePart } from '@ohmbase/netlist';
import type { Netlist, ProjectDocument } from '@ohmbase/netlist';
import { routeNetlist } from '@ohmbase/router';
import { codeToString, generateCode } from '@ohmbase/codegen';
import { runErc } from '@ohmbase/erc';
import { getPart, PARTS } from '@ohmbase/library';
import { useTheme } from '../../theme/ThemeProvider';
import { Wordmark } from '../../theme/Wordmark';
import { Icon } from '../../theme/icons';
import { useProjectStore } from '../../store/projectStore';
import { indexedDbStore } from '../../persistence/indexeddb';
import { CircuitCanvas, PART_DND_MIME } from '../../features/canvas/CircuitCanvas';
import { ContextMenu } from '../../features/canvas/ContextMenu';
import type { Pt } from '../../features/canvas/geometry';
import { nextRef } from '../../data/demoProject';
import { CodePanel } from '../../features/code-panel/CodePanel';
import { SettingsModal } from '../../features/settings/SettingsModal';
import { useConnection } from '../../ai/connectionStore';
import { mockProvider, openAiProvider } from '../../ai/providers';
import { generateCircuit } from '../../ai/generate';
import type { Stage } from '../../ai/generate';
import { explainGeneration } from '../../ai/persona';
import { captureCircuitPng, netlistsDiffer } from '../../ai/captureCanvas';
import { ArduinoRunner, FQBN, firmwareToSimState, httpCompileService, inputPins, isAvrBoard, lightweightEngine, parseIntelHex } from '@ohmbase/sim';
import { PartPopover } from '../../features/part-popover/PartPopover';
import type { Msg } from '../../features/ai-panel/AssistantChat';
import { FloatingAI } from '../../features/ai-panel/FloatingAI';

let MSG_ID = 0;
const nextId = () => ++MSG_ID;

function stageLabel(s: Stage): string {
  switch (s) {
    case 'understanding':
      return 'Understanding your idea…';
    case 'rulecheck':
      return 'Checking electrical rules…';
    case 'routing':
      return 'Routing — comparing wiring options…';
    case 'done':
      return 'Built ✓';
    default:
      return 'Rule check failed';
  }
}

export function EditorScreen() {
  const t = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const conn = useConnection();

  const doc = useProjectStore((s) => s.doc);
  const view = useProjectStore((s) => s.view);
  const setView = useProjectStore((s) => s.setView);
  const loadDoc = useProjectStore((s) => s.loadDoc);

  const [activeId, setActiveId] = useState<'A' | 'B' | 'C'>('A');
  const [highlightNet, setHighlightNet] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [simOn, setSimOn] = useState(false);
  const [pressed, setPressed] = useState<string[]>([]);
  const [timeMs, setTimeMs] = useState(0);
  const [simEngine, setSimEngine] = useState<'approx' | 'compiling' | 'firmware'>('approx');
  const [fwPins, setFwPins] = useState<Record<string, boolean>>({});
  const [compileMsg, setCompileMsg] = useState('');
  const fwRunner = useRef<ArduinoRunner | null>(null);
  const [justBuilt, setJustBuilt] = useState(false);
  const [onboard, setOnboard] = useState(() => {
    try {
      return !localStorage.getItem('ohmbase_onboarded_v1');
    } catch {
      return false;
    }
  });
  const [showHistory, setShowHistory] = useState(false);
  const [wiringMode, setWiringMode] = useState(false);
  const [pendingPin, setPendingPin] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ ref: string; x: number; y: number } | null>(null);
  const [menu, setMenu] = useState<{ kind: 'part' | 'wire'; id: string; x: number; y: number } | null>(null);
  const undoStack = useRef<ProjectDocument[]>([]);
  const [undoDepth, setUndoDepth] = useState(0);
  const autoGen = useRef<Set<string>>(new Set());

  // "Build it" from the workspace creates an empty project carrying the description as intent —
  // generate it automatically on first open (BUILD_SPEC §9 staged generation).
  useEffect(() => {
    if (doc && doc.netlist.parts.length === 0 && doc.netlist.intent && !autoGen.current.has(doc.id)) {
      autoGen.current.add(doc.id);
      void runGeneration(doc.netlist.intent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  const commit = (next: ProjectDocument, prev: ProjectDocument) => {
    undoStack.current.push(prev);
    setUndoDepth(undoStack.current.length);
    loadDoc(next);
    void indexedDbStore.put(next);
  };

  function setValue(ref: string, value: string) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const newNetlist = applyDiff(current.netlist, { set_values: { [ref]: value } });
    const entry = { id: `h${nextId()}`, label: `You · ${ref} → ${value.replace('ohm', 'Ω')}`, stamp: Date.now(), author: 'user' as const, snapshot: { netlist: newNetlist, layout: current.layout } };
    const next: ProjectDocument = { ...current, netlist: newNetlist, code: '', modifiedAt: Date.now(), history: [...current.history, entry] };
    commit(next, current);
  }

  function undo() {
    const prev = undoStack.current.pop();
    setUndoDepth(undoStack.current.length);
    if (prev) {
      loadDoc(prev);
      void indexedDbStore.put(prev);
    }
  }

  function restore(snapshot: { netlist: Netlist; layout: ProjectDocument['layout'] }) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const next: ProjectDocument = { ...current, netlist: snapshot.netlist, layout: snapshot.layout, code: '', modifiedAt: Date.now() };
    commit(next, current);
  }

  // Drag a library part onto the canvas → a loose, unwired part (ERC then flags its open pins).
  function dropPart(lib: string, at: Pt) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const def = getPart(lib);
    if (!def) return;
    const ref = nextRef(current.netlist.parts, lib);
    const newNetlist = applyDiff(current.netlist, { add_parts: [{ ref, lib, ...(def.defaultValue ? { value: def.defaultValue } : {}) }] });
    const layout = { ...current.layout, placements: [...current.layout.placements, { ref, x: Math.round(at.x), y: Math.round(at.y), rotation: 0 as const }] };
    const entry = { id: `h${nextId()}`, label: `You · added ${ref} (${def.name})`, stamp: Date.now(), author: 'user' as const, snapshot: { netlist: newNetlist, layout } };
    commit({ ...current, netlist: newNetlist, layout, code: '', modifiedAt: Date.now(), history: [...current.history, entry] }, current);
  }

  // Reposition a placed part. No history checkpoint (moves are frequent) — still Undo-able via commit.
  function movePart(ref: string, at: Pt) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const placements = current.layout.placements.map((p) => (p.ref === ref ? { ...p, x: Math.round(at.x), y: Math.round(at.y) } : p));
    commit({ ...current, layout: { ...current.layout, placements }, code: '', modifiedAt: Date.now() }, current);
  }

  function deletePart(ref: string) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const newNetlist = removePart(current.netlist, ref);
    const layout = { ...current.layout, placements: current.layout.placements.filter((p) => p.ref !== ref) };
    const entry = { id: `h${nextId()}`, label: `You · deleted ${ref}`, stamp: Date.now(), author: 'user' as const, snapshot: { netlist: newNetlist, layout } };
    commit({ ...current, netlist: newNetlist, layout, code: '', modifiedAt: Date.now(), history: [...current.history, entry] }, current);
  }

  function deleteWire(net: string) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const newNetlist = applyDiff(current.netlist, { remove_nets: [net] });
    const entry = { id: `h${nextId()}`, label: `You · removed ${net}`, stamp: Date.now(), author: 'user' as const, snapshot: { netlist: newNetlist, layout: current.layout } };
    commit({ ...current, netlist: newNetlist, code: '', modifiedAt: Date.now(), history: [...current.history, entry] }, current);
  }

  useEffect(() => {
    if (!simOn) return;
    const h = window.setInterval(() => {
      setTimeMs((ms) => ms + 250);
      const runner = fwRunner.current;
      const current = useProjectStore.getState().doc;
      if (runner && current) {
        for (const { pin, partRef } of inputPins(current.netlist)) runner.setInputLow(pin, pressed.includes(partRef));
        runner.run(800_000); // cycles of real firmware per tick
        setFwPins(runner.read().pinHigh);
      }
    }, 250);
    return () => window.clearInterval(h);
  }, [simOn, pressed]);

  useEffect(() => {
    let alive = true;
    if (id) indexedDbStore.get(id).then((d) => alive && loadDoc(d));
    return () => {
      alive = false;
    };
  }, [id, loadDoc]);

  const variants = useMemo(() => (doc ? routeNetlist(doc.netlist, doc.layout) : []), [doc]);
  const code = useMemo(() => (doc ? generateCode(doc.netlist) : { lines: [] }), [doc]);
  const erc = useMemo(() => (doc ? runErc(doc.netlist) : null), [doc]);
  const ercErrors = erc ? erc.findings.filter((f) => f.severity === 'error') : [];

  useEffect(() => {
    const rec = variants.find((v) => v.recommended);
    if (rec) setActiveId(rec.id);
  }, [variants]);

  const activeRoute = variants.find((v) => v.id === activeId) ?? variants[0] ?? null;
  const simState = useMemo(() => {
    if (!simOn || !doc || simEngine === 'compiling') return null;
    if (simEngine === 'firmware') return firmwareToSimState(doc.netlist, fwPins, pressed);
    return lightweightEngine.evaluate(doc.netlist, { pressedRefs: pressed, timeMs });
  }, [simOn, simEngine, doc, fwPins, pressed, timeMs]);
  const canSimulate = !!doc && doc.netlist.parts.length > 0;
  const togglePress = (ref: string) =>
    setPressed((p) => (p.includes(ref) ? p.filter((x) => x !== ref) : [...p, ref]));

  async function startSim() {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    setWiringMode(false);
    setPressed([]);
    setTimeMs(0);
    setFwPins({});
    setCompileMsg('');
    fwRunner.current = null;
    setSimOn(true);
    // Real firmware via AVR8js when a compile service is configured and the board is AVR.
    if (isAvrBoard(current.board) && conn.compileEndpoint.trim()) {
      setSimEngine('compiling');
      const sketch = codeToString(generateCode(current.netlist));
      const result = await httpCompileService(conn.compileEndpoint).compile(sketch, FQBN[current.board] ?? 'arduino:avr:uno');
      if (result.ok) {
        try {
          fwRunner.current = new ArduinoRunner(parseIntelHex(result.hex));
          setSimEngine('firmware');
        } catch {
          setSimEngine('approx');
          setCompileMsg('Could not load firmware — using approximate model.');
        }
      } else {
        setSimEngine('approx');
        setCompileMsg(`Compile failed (${result.error}) — using approximate model.`);
      }
    } else {
      setSimEngine('approx');
    }
  }

  function stopSim() {
    setSimOn(false);
    fwRunner.current = null;
    setSimEngine('approx');
    setCompileMsg('');
  }

  // Hand-wiring (BUILD_SPEC §9.3): required pins not yet connected are flagged red while wiring.
  const flaggedPins = useMemo(() => {
    if (!doc || !wiringMode) return [];
    const used = new Set(doc.netlist.nets.flatMap((n) => n.pins));
    const out: string[] = [];
    for (const part of doc.netlist.parts) {
      const def = getPart(part.lib);
      if (!def) continue;
      for (const pin of def.pins) if (pin.required && !used.has(`${part.ref}.${pin.id}`)) out.push(`${part.ref}.${pin.id}`);
    }
    return out;
  }, [doc, wiringMode]);

  function addConnection(a: string, b: string) {
    const current = useProjectStore.getState().doc;
    if (!current) return;
    const nets = current.netlist.nets.map((n) => ({ ...n, pins: [...n.pins] }));
    const ai = nets.findIndex((n) => n.pins.includes(a));
    const bi = nets.findIndex((n) => n.pins.includes(b));
    let newNets: typeof nets;
    if (ai >= 0 && bi >= 0 && ai !== bi) {
      nets[ai]!.pins = [...new Set([...nets[ai]!.pins, ...nets[bi]!.pins])];
      newNets = nets.filter((_, i) => i !== bi);
    } else if (ai >= 0) {
      nets[ai]!.pins = [...new Set([...nets[ai]!.pins, b])];
      newNets = nets;
    } else if (bi >= 0) {
      nets[bi]!.pins = [...new Set([...nets[bi]!.pins, a])];
      newNets = nets;
    } else {
      newNets = [...nets, { name: `NET_${nets.length + 1}`, pins: [a, b] }];
    }
    const newNetlist = { ...current.netlist, nets: newNets };
    const entry = { id: `h${nextId()}`, label: `You · wired ${a} ↔ ${b}`, stamp: Date.now(), author: 'user' as const, snapshot: { netlist: newNetlist, layout: current.layout } };
    commit({ ...current, netlist: newNetlist, code: '', modifiedAt: Date.now(), history: [...current.history, entry] }, current);
  }

  function onPinClick(pinRef: string) {
    if (!pendingPin) {
      setPendingPin(pinRef);
      return;
    }
    if (pendingPin === pinRef) {
      setPendingPin(null);
      return;
    }
    addConnection(pendingPin, pinRef);
    setPendingPin(null);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pendingPin) setPendingPin(null);
      else if (wiringMode) setWiringMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pendingPin, wiringMode]);

  async function visionReview(prompt: string, prevNetlist: Netlist) {
    try {
      await new Promise((r) => setTimeout(r, 150));
      const svg = document.querySelector('main svg');
      const png = await captureCircuitPng(svg instanceof SVGSVGElement ? svg : null);
      const current = useProjectStore.getState().doc;
      if (!png || !current) return;
      setMessages((m) => [...m, { role: 'system', text: 'Looking at the rendered circuit…' }]);
      const provider = openAiProvider({ endpoint: conn.endpoint, apiKey: conn.apiKey, model: conn.model });
      const r2 = await generateCircuit({ prompt, board: current.board, provider, imageDataUrl: png });
      if (r2.ok && netlistsDiffer(prevNetlist, r2.netlist)) {
        const built = { ...current, netlist: r2.netlist, layout: r2.layout, code: '', modifiedAt: Date.now() };
        loadDoc(built);
        await indexedDbStore.put(built);
        setMessages((m) => [...m, { role: 'assistant', text: 'I reviewed the rendered circuit and adjusted the wiring.' }]);
      } else {
        setMessages((m) => [...m, { role: 'system', text: 'Visual review: looks correct ✓' }]);
      }
    } catch {
      /* vision review is best-effort */
    }
  }

  function sendPrompt() {
    const prompt = input.trim();
    if (!prompt || busy) return;
    setInput('');
    void runGeneration(prompt);
  }

  async function runGeneration(prompt: string) {
    const current = useProjectStore.getState().doc;
    if (!prompt || busy || !current) return;
    setBusy(true);
    const stepId = nextId();
    setMessages((m) => [...m, { role: 'user', text: prompt }, { id: stepId, role: 'system', text: 'Understanding your idea…' }]);
    const update = (text: string) => setMessages((m) => m.map((x) => (x.id === stepId ? { ...x, text } : x)));

    const provider = conn.isConfigured()
      ? openAiProvider({ endpoint: conn.endpoint, apiKey: conn.apiKey, model: conn.model })
      : mockProvider;

    try {
      const result = await generateCircuit({ prompt, board: current.board, provider, onStage: (s) => update(stageLabel(s)) });
      if (!result.ok) {
        update('Could not satisfy the rule check.');
        setMessages((m) => [...m, { role: 'system', text: result.report.findings.map((f) => f.human).join('; ') || 'No valid circuit produced.' }]);
        setBusy(false);
        return;
      }
      update('Understanding ✓ · Rule check ✓ · Routing ✓');
      const entry = { id: `h${nextId()}`, label: `AI · ${prompt.length > 38 ? prompt.slice(0, 38) + '…' : prompt}`, stamp: Date.now(), author: 'ai' as const, snapshot: { netlist: result.netlist, layout: result.layout } };
      const built: ProjectDocument = { ...current, netlist: result.netlist, layout: result.layout, code: '', modifiedAt: Date.now(), history: [...current.history, entry] };
      commit(built, current);
      // Staged reveal: show the placed parts first, then the wires (BUILD_SPEC §9.1).
      setJustBuilt(true);
      window.setTimeout(() => setJustBuilt(false), 500);
      setMessages((m) => [...m, { role: 'assistant', text: explainGeneration(conn.persona, result.netlist) }]);
      setBusy(false);
      if (conn.isConfigured() && conn.visionModels.includes(conn.model)) void visionReview(prompt, result.netlist);
    } catch (e) {
      update('Generation failed.');
      setMessages((m) => [...m, { role: 'system', text: e instanceof Error ? e.message : 'Error contacting the model.' }]);
      setBusy(false);
    }
  }

  const iconBtn = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: 'transparent',
    border: `1px solid ${t.panelBorder}`,
    padding: '7px 12px',
    fontSize: 13,
    color: t.ink,
  } as const;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: t.bg }}>
      <header style={{ height: 54, flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: 16, padding: '0 16px', background: t.panel, borderBottom: `1px solid ${t.panelBorder}` }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', padding: 0 }}>
          <Wordmark size={18} />
        </button>
        <span style={{ fontWeight: 600, fontSize: 14 }}>{doc?.name ?? 'Loading…'}</span>
        <span className="ob-mono" style={{ fontSize: 11, color: t.faint }}>
          saved
        </span>
        {erc && (
          <span
            className="ob-mono"
            title={erc.pass ? 'All electrical rule checks pass' : ercErrors.map((f) => f.human).join('\n')}
            style={{ fontSize: 11, padding: '2px 8px', background: erc.pass ? t.okSoft : t.errSoft, color: erc.pass ? t.ok : t.err, border: `1px solid ${erc.pass ? t.ok : t.err}` }}
          >
            {erc.pass ? '✓ ERC' : `${ercErrors.length} issue${ercErrors.length !== 1 ? 's' : ''}`}
          </span>
        )}

        <div style={{ flex: 1 }} />

        <button onClick={undo} disabled={undoDepth === 0} style={{ ...iconBtn, opacity: undoDepth === 0 ? 0.5 : 1 }}>
          <Icon name="undo" size={15} /> Undo
        </button>
        <div style={{ display: 'flex', border: `1px solid ${t.panelBorder}` }}>
          {(['wiring', 'schematic'] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} style={{ padding: '7px 14px', fontSize: 13, textTransform: 'capitalize', border: 'none', background: view === v ? t.accent : 'transparent', color: view === v ? t.accentInk : t.ink }}>
              {v}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            setWiringMode((w) => {
              const next = !w;
              if (next) setSimOn(false);
              return next;
            });
            setPendingPin(null);
          }}
          title="Hand-wire pins: click a pin, then click another to connect"
          style={{ ...iconBtn, background: wiringMode ? t.accentSoft : 'transparent', borderColor: wiringMode ? t.accent : t.panelBorder }}
        >
          <Icon name="wire" size={15} /> Wire
        </button>
        <button onClick={() => { setShowCode((s) => !s); setShowHistory(false); }} style={{ ...iconBtn, background: showCode ? t.accentSoft : 'transparent', borderColor: showCode ? t.accent : t.panelBorder }}>
          <Icon name="code" size={15} /> Code
        </button>
        <button onClick={() => { setShowHistory((s) => !s); setShowCode(false); }} style={{ ...iconBtn, background: showHistory ? t.accentSoft : 'transparent', borderColor: showHistory ? t.accent : t.panelBorder }}>
          <Icon name="clock" size={15} /> History
        </button>
        <button
          onClick={() => (simOn ? stopSim() : void startSim())}
          disabled={!canSimulate}
          style={{ ...iconBtn, background: simOn ? t.ok : 'transparent', color: simOn ? '#fff' : t.ink, borderColor: simOn ? t.ok : t.panelBorder, opacity: canSimulate ? 1 : 0.5 }}
        >
          <Icon name={simOn ? 'stop' : 'play'} size={14} fill={simOn ? '#fff' : t.ink} /> {simOn ? 'Stop' : 'Simulate'}
        </button>
        <button onClick={() => setShowSettings(true)} style={{ ...iconBtn, padding: 8 }} aria-label="Settings">
          <Icon name="gear" size={16} />
        </button>
      </header>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <aside style={{ width: 230, flex: '0 0 auto', background: t.panel, borderRight: `1px solid ${t.panelBorder}`, overflowY: 'auto', padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: `1px solid ${t.panelBorder}`, padding: '7px 10px', marginBottom: 14, color: t.faint }}>
            <Icon name="search" size={15} />
            <span style={{ fontSize: 13 }}>Search parts</span>
          </div>
          {(
            [
              ['OUTPUT', ['led_5mm', 'buzzer']],
              ['INPUT', ['button_6mm']],
              ['PASSIVES', ['resistor', 'capacitor']],
            ] as const
          ).map(([group, ids]) => (
            <div key={group} style={{ marginBottom: 16 }}>
              <div className="ob-mono" style={{ fontSize: 10, letterSpacing: 0.8, color: t.faint, marginBottom: 8 }}>
                {group}
              </div>
              {ids.map((id) => {
                const def = PARTS[id];
                if (!def) return null;
                return (
                  <div
                    key={id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(PART_DND_MIME, id);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    title={`Drag ${def.name} onto the canvas`}
                    style={{ border: `1px solid ${t.panelBorder}`, padding: '8px 10px', marginBottom: 6, fontSize: 13, background: t.bg, cursor: 'grab' }}
                  >
                    {def.name}
                  </div>
                );
              })}
            </div>
          ))}
          <div style={{ fontSize: 11, color: t.faint, lineHeight: 1.5, marginTop: 4 }}>
            Drag a part onto the canvas, then use <b>Wire</b> to connect it — or ask the assistant to integrate it.
          </div>
        </aside>

        <main className="ob-dotgrid" style={{ flex: 1, position: 'relative', minWidth: 0 }}>
          {onboard && doc && (
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 2,
                background: t.ink,
                color: '#FAF6EE',
                padding: '8px 14px',
                fontSize: 12.5,
                display: 'flex',
                gap: 14,
                alignItems: 'center',
                boxShadow: t.shadowBig,
              }}
            >
              <span>Tip: tap a part to change its value · use <b>Wire</b> to connect pins · <b>Simulate</b> to test it</span>
              <button
                onClick={() => {
                  try {
                    localStorage.setItem('ohmbase_onboarded_v1', '1');
                  } catch {
                    /* ignore */
                  }
                  setOnboard(false);
                }}
                style={{ border: 'none', background: 'transparent', color: '#B5AC9C', cursor: 'pointer', fontSize: 12.5 }}
              >
                Got it
              </button>
            </div>
          )}

          {variants.length > 0 && (
            <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 1, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
              <div style={{ display: 'flex', border: `1px solid ${t.panelBorder}`, background: t.panel }}>
                {variants.map((v) => (
                  <button key={v.id} onClick={() => setActiveId(v.id)} title={v.meta.sub} style={{ position: 'relative', padding: '6px 12px', border: 'none', borderLeft: v.id !== 'A' ? `1px solid ${t.panelBorder}` : 'none', background: activeId === v.id ? t.accent : 'transparent', color: activeId === v.id ? t.accentInk : t.ink, fontFamily: t.mono, fontSize: 12 }}>
                    {v.id}
                    {v.recommended && <span style={{ position: 'absolute', top: -5, right: -5, width: 7, height: 7, borderRadius: '50%', background: t.ok }} />}
                  </button>
                ))}
              </div>
              <span className="ob-mono" style={{ fontSize: 10, color: t.inkSoft, background: t.panel, border: `1px solid ${t.panelBorder}`, padding: '2px 6px' }}>
                {variants.find((v) => v.id === activeId)?.meta.sub}
              </span>
            </div>
          )}

          {doc ? (
            <CircuitCanvas
              doc={doc}
              mode={view}
              route={justBuilt ? null : activeRoute}
              highlightNet={highlightNet}
              onHoverNet={setHighlightNet}
              sim={simState}
              onPressPart={togglePress}
              onSelectPart={wiringMode ? undefined : (ref, x, y) => setSelected({ ref, x, y })}
              onMovePart={movePart}
              onDropPart={simOn ? undefined : dropPart}
              onContextPart={(ref, x, y) => setMenu({ kind: 'part', id: ref, x, y })}
              onContextWire={(net, x, y) => setMenu({ kind: 'wire', id: net, x, y })}
              wiringMode={wiringMode}
              pendingPin={pendingPin}
              flaggedPins={flaggedPins}
              onPinClick={onPinClick}
            />
          ) : (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.faint, fontSize: 14 }}>
              Loading project…
            </div>
          )}

          {simOn && (
            <div style={{ position: 'absolute', left: 12, right: 12, bottom: 12, background: t.ink, color: '#FAF6EE', fontFamily: t.mono, fontSize: 12, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span>
                {simEngine === 'compiling' ? 'Compiling firmware…' : simState?.serial.join('  ·  ') || 'Serial monitor — running'}
              </span>
              <span style={{ color: simEngine === 'firmware' ? '#8BE06B' : '#E0A23C' }}>
                {simEngine === 'firmware'
                  ? 'live · real firmware (AVR8js)'
                  : compileMsg || 'approximate model · set a compile endpoint for real firmware'}
              </span>
            </div>
          )}
        </main>

        {showCode ? (
          <aside style={{ width: 380, flex: '0 0 auto', borderLeft: `1px solid ${t.panelBorder}` }}>
            <CodePanel model={code} highlightNet={highlightNet} onHoverNet={setHighlightNet} />
          </aside>
        ) : showHistory ? (
          <aside style={{ width: 300, flex: '0 0 auto', background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 14px', borderBottom: `1px solid ${t.panelBorder}`, fontFamily: t.head, fontWeight: 700, fontSize: 14 }}>History</div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
              {(!doc || doc.history.length === 0) && <div style={{ color: t.faint, fontSize: 13 }}>No checkpoints yet. Generations and edits appear here.</div>}
              {doc &&
                [...doc.history].reverse().map((h) => (
                  <button key={h.id} onClick={() => restore(h.snapshot)} title="Restore this checkpoint" style={{ display: 'block', width: '100%', textAlign: 'left', background: t.bg, border: `1px solid ${t.panelBorder}`, padding: '9px 11px', marginBottom: 8, cursor: 'pointer' }}>
                    <div style={{ fontSize: 13, color: t.ink }}>{h.label}</div>
                    <div className="ob-mono" style={{ fontSize: 10.5, color: t.faint, marginTop: 3 }}>{new Date(h.stamp).toLocaleTimeString()}</div>
                  </button>
                ))}
            </div>
          </aside>
        ) : conn.aiMode === 'docked' ? (
          <aside style={{ width: 300, flex: '0 0 auto', background: t.panel, borderLeft: `1px solid ${t.panelBorder}`, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 14px', borderBottom: `1px solid ${t.panelBorder}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: t.head, fontWeight: 700, fontSize: 14 }}>Assistant</span>
              <span className="ob-mono" style={{ fontSize: 10, color: t.faint }}>{conn.isConfigured() ? conn.model : 'built-in model'}</span>
            </div>
            <div style={{ flex: 1, padding: 14, overflowY: 'auto' }}>
              {erc && erc.findings.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div className="ob-mono" style={{ fontSize: 11, letterSpacing: 0.6, color: t.inkSoft, marginBottom: 8 }}>
                    RULE CHECK
                  </div>
                  {erc.findings.map((f, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, background: f.severity === 'error' ? t.errSoft : t.bg, border: `1px solid ${f.severity === 'error' ? t.err : t.panelBorder}`, padding: '8px 10px', marginBottom: 8, fontSize: 12.5, lineHeight: 1.45 }}>
                      <span className="ob-mono" style={{ color: f.severity === 'error' ? t.err : t.warn, flex: '0 0 auto' }}>
                        {f.rule}
                      </span>
                      <span style={{ color: t.ink }}>{f.human}</span>
                    </div>
                  ))}
                </div>
              )}

              {messages.length === 0 && (!erc || erc.findings.length === 0) && (
                <div style={{ background: t.bg, border: `1px solid ${t.panelBorder}`, padding: '10px 12px', fontSize: 13, color: t.inkSoft, lineHeight: 1.5 }}>
                  {erc?.pass ? 'This circuit passes all electrical rule checks. Ask me to change it — "add a buzzer on D8", "make the LED green" — and I’ll wire it up, checked before you see it.' : 'Describe a circuit and I’ll wire it up — checked before you ever see it.'}
                </div>
              )}

              {messages.map((m, i) => (
                <div key={i} style={{ marginBottom: 10, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div
                    style={{
                      maxWidth: '88%',
                      fontSize: 12.5,
                      lineHeight: 1.45,
                      padding: '8px 11px',
                      background: m.role === 'user' ? t.accent : m.role === 'system' ? 'transparent' : t.bg,
                      color: m.role === 'user' ? t.accentInk : m.role === 'system' ? t.inkSoft : t.ink,
                      border: m.role === 'assistant' ? `1px solid ${t.panelBorder}` : 'none',
                      fontFamily: m.role === 'system' ? t.mono : t.body,
                      fontStyle: m.role === 'system' ? 'normal' : 'normal',
                    }}
                  >
                    {m.role === 'system' ? `· ${m.text}` : m.text}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: 12, borderTop: `1px solid ${t.panelBorder}`, display: 'flex', gap: 8 }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendPrompt();
                  }
                }}
                disabled={busy}
                placeholder={busy ? 'Working…' : 'Ask or describe…'}
                style={{ flex: 1, border: `1px solid ${t.panelBorder}`, padding: '8px 10px', fontSize: 13, outline: 'none', background: t.bg, color: t.ink }}
              />
              <button onClick={() => void sendPrompt()} disabled={busy} style={{ border: `1px solid ${t.accent}`, background: t.accent, color: t.accentInk, padding: '0 12px', opacity: busy ? 0.6 : 1 }}>
                <Icon name="send" size={16} />
              </button>
            </div>
          </aside>
        ) : null}
      </div>

      {conn.aiMode === 'floating' && doc && (
        <FloatingAI
          messages={messages}
          input={input}
          setInput={setInput}
          onSend={sendPrompt}
          busy={busy}
          model={conn.isConfigured() ? conn.model : 'built-in model'}
          emptyState={
            <div style={{ background: t.bg, border: `1px solid ${t.panelBorder}`, padding: '10px 12px', fontSize: 13, color: t.inkSoft, lineHeight: 1.5 }}>
              Describe a change — "add a buzzer on D8", "make the LED green" — and I’ll wire it up, checked before you see it.
            </div>
          }
        />
      )}

      {selected && doc && (
        <PartPopover doc={doc} partRef={selected.ref} at={{ x: selected.x, y: selected.y }} onSetValue={setValue} onClose={() => setSelected(null)} />
      )}
      {menu && doc && (
        <ContextMenu
          at={{ x: menu.x, y: menu.y }}
          onClose={() => setMenu(null)}
          items={
            menu.kind === 'part'
              ? [
                  ...((getPart(doc.netlist.parts.find((p) => p.ref === menu.id)?.lib ?? '')?.values?.length ?? 0) > 0
                    ? [{ label: 'Edit value…', onClick: () => setSelected({ ref: menu.id, x: menu.x, y: menu.y }) }]
                    : []),
                  { label: `Delete ${menu.id}`, danger: true, onClick: () => deletePart(menu.id) },
                ]
              : [{ label: 'Delete connection', danger: true, onClick: () => deleteWire(menu.id) }]
          }
        />
      )}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
