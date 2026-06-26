import { useEffect, useRef, useState } from 'react';
import { getBoard } from '@ohmbase/library';
import type { PartPlacement, ProjectDocument, RouteVariant } from '@ohmbase/netlist';
import type { SimState } from '@ohmbase/sim';
import { useTheme } from '../../theme/ThemeProvider';
import { Icon } from '../../theme/icons';
import { fitViewBoxRect, pinDots } from './geometry';
import type { Pt, Rect } from './geometry';
import { BuzzerArt, ButtonArt, CapacitorArt, LED_COLORS, LedArt, ResistorArt, UnoArt } from './parts';
import { BoardSymbol, BuzzerSymbol, ButtonSymbol, CapacitorSymbol, LedSymbol, ResistorSymbol } from './symbols';

export type CanvasMode = 'wiring' | 'schematic';

/** MIME type carrying a library part id during a sidebar drag-to-place. */
export const PART_DND_MIME = 'application/x-ohmbase-part';

const PIN_FILL: Record<string, string> = {
  power: '#FF6B6B',
  ground: '#666666',
  power_in: '#FFD700',
  power_out: '#666666',
};

const ZOOM_MIN = 0.25; // most zoomed-out, relative to fit
const ZOOM_MAX = 8; // most zoomed-in, relative to fit

function valueOf(doc: ProjectDocument, ref: string): string | undefined {
  return doc.netlist.parts.find((p) => p.ref === ref)?.value;
}

function libOf(doc: ProjectDocument, ref: string): string | null {
  return doc.netlist.parts.find((p) => p.ref === ref)?.lib ?? null;
}

function PartBody({
  pl,
  doc,
  mode,
  lit,
  pressed,
  boardOn,
}: {
  pl: PartPlacement;
  doc: ProjectDocument;
  mode: CanvasMode;
  lit: boolean;
  pressed: boolean;
  boardOn: boolean;
}) {
  const board = getBoard(doc.board);
  if (board && pl.ref === board.ref) return mode === 'wiring' ? <UnoArt sim={boardOn} label={board.ref} /> : <BoardSymbol />;
  const lib = libOf(doc, pl.ref);
  const value = valueOf(doc, pl.ref);
  if (lib === 'resistor') return mode === 'wiring' ? <ResistorArt value={value} /> : <ResistorSymbol />;
  if (lib === 'led_5mm') {
    const color = LED_COLORS[value ?? 'red'] ?? LED_COLORS['red']!;
    return mode === 'wiring' ? <LedArt color={value} lit={lit} /> : <LedSymbol color={color} />;
  }
  if (lib === 'button_6mm') return mode === 'wiring' ? <ButtonArt pressed={pressed} /> : <ButtonSymbol />;
  if (lib === 'buzzer') return mode === 'wiring' ? <BuzzerArt beeping={lit} /> : <BuzzerSymbol />;
  if (lib === 'capacitor') return mode === 'wiring' ? <CapacitorArt /> : <CapacitorSymbol />;
  return null;
}

/** Map a client (screen) point to SVG user-space, honoring the current viewBox + preserveAspectRatio. */
function clientToSvg(svg: SVGSVGElement, clientX: number, clientY: number): Pt {
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const p = pt.matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

export function CircuitCanvas({
  doc,
  mode,
  route,
  highlightNet = null,
  onHoverNet,
  showPinLabels = true,
  sim = null,
  onPressPart,
  onSelectPart,
  onMovePart,
  onDropPart,
  onContextPart,
  onContextWire,
  wiringMode = false,
  pendingPin = null,
  flaggedPins,
  onPinClick,
}: {
  doc: ProjectDocument;
  mode: CanvasMode;
  route: RouteVariant | null;
  highlightNet?: string | null;
  onHoverNet?: (net: string | null) => void;
  showPinLabels?: boolean;
  sim?: SimState | null;
  onPressPart?: (ref: string) => void;
  onSelectPart?: (ref: string, x: number, y: number) => void;
  onMovePart?: (ref: string, at: Pt) => void;
  onDropPart?: (lib: string, at: Pt) => void;
  onContextPart?: (ref: string, x: number, y: number) => void;
  onContextWire?: (net: string, x: number, y: number) => void;
  wiringMode?: boolean;
  pendingPin?: string | null;
  flaggedPins?: string[];
  onPinClick?: (pinRef: string) => void;
}) {
  const t = useTheme();
  const svgRef = useRef<SVGSVGElement | null>(null);

  // ── Zoom / pan ────────────────────────────────────────────────────────────
  // Auto-fit until the user takes control, then respect their chosen viewBox.
  const [vb, setVb] = useState<Rect | null>(null);
  const [userAdjusted, setUserAdjusted] = useState(false);
  const [panning, setPanning] = useState(false);
  const fit = fitViewBoxRect(doc);
  const view = userAdjusted && vb ? vb : fit;
  const viewRef = useRef<Rect>(view);
  viewRef.current = view;
  const zoomPct = Math.round((fit.w / view.w) * 100);

  // Reframe when a different project loads.
  useEffect(() => {
    setUserAdjusted(false);
    setVb(null);
  }, [doc.id]);

  function applyZoom(factor: number, cx: number, cy: number) {
    const cur = viewRef.current;
    const minW = fit.w / ZOOM_MAX;
    const maxW = fit.w * (1 / ZOOM_MIN);
    const nw = Math.max(minW, Math.min(maxW, cur.w * factor));
    const f = nw / cur.w;
    const nh = cur.h * f;
    setVb({ x: cx - (cx - cur.x) * f, y: cy - (cy - cur.y) * f, w: nw, h: nh });
    setUserAdjusted(true);
  }

  // Wheel-zoom around the cursor. Native listener so preventDefault isn't passive-blocked.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = clientToSvg(svg, e.clientX, e.clientY);
      applyZoom(e.deltaY > 0 ? 1.1 : 1 / 1.1, p.x, p.y);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
    // applyZoom reads fit/viewRef via closure; fit identity changes per render but the handler is
    // rebound each render which is fine (cheap) and keeps the clamp anchored to the latest fit.
  });

  function beginPan(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const k = 1 / ctm.a; // world units per screen pixel (uniform under meet)
    const sx = e.clientX;
    const sy = e.clientY;
    const base = viewRef.current;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
      moved = true;
      setPanning(true);
      setVb({ x: base.x - (ev.clientX - sx) * k, y: base.y - (ev.clientY - sy) * k, w: base.w, h: base.h });
      setUserAdjusted(true);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setPanning(false);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  // ── Part move (drag a placed part) ────────────────────────────────────────
  const [preview, setPreview] = useState<{ ref: string; x: number; y: number } | null>(null);
  const moving = preview !== null;

  function beginPartDrag(e: React.PointerEvent, pl: PartPlacement) {
    if (e.button !== 0) return;
    e.stopPropagation(); // never start a pan
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const k = 1 / ctm.a;
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = pl.x;
    const oy = pl.y;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
      moved = true;
      setPreview({ ref: pl.ref, x: ox + (ev.clientX - sx) * k, y: oy + (ev.clientY - sy) * k });
    };
    const finish = (commitMove: boolean, ev?: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', onKey);
      setPreview(null);
      if (!moved) {
        if (ev) onSelectPart?.(pl.ref, ev.clientX, ev.clientY); // a click, not a drag
        return;
      }
      if (commitMove && ev) onMovePart?.(pl.ref, { x: ox + (ev.clientX - sx) * k, y: oy + (ev.clientY - sy) * k });
    };
    const up = (ev: PointerEvent) => finish(true, ev);
    const onKey = (ke: KeyboardEvent) => {
      if (ke.key === 'Escape') finish(false); // revert (#45)
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', onKey);
  }

  // ── Drag-to-place (drop from the library sidebar) ─────────────────────────
  function onDrop(e: React.DragEvent) {
    const lib = e.dataTransfer.getData(PART_DND_MIME);
    if (!lib || !onDropPart) return;
    e.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;
    onDropPart(lib, clientToSvg(svg, e.clientX, e.clientY));
  }

  const dots = pinDots(doc, wiringMode);
  const nets = route ? Object.entries(route.segmentsByNet) : [];
  const boardRef = getBoard(doc.board)?.ref;
  const anyLit = !!sim && sim.ledLit.length > 0;
  const viewBox = `${view.x} ${view.y} ${view.w} ${view.h}`;

  return (
    <div
      style={{ position: 'absolute', inset: 0 }}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes(PART_DND_MIME)) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }
      }}
      onDrop={onDrop}
    >
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        style={{ touchAction: 'none', cursor: panning ? 'grabbing' : 'grab', display: 'block' }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Pan surface — under everything, so parts/pins/wires keep their own handlers. */}
        <rect x={-100000} y={-100000} width={200000} height={200000} fill="transparent" onPointerDown={beginPan} />

        {/* Wires */}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          {nets.map(([netName, paths]) =>
            paths.map((p, i) => {
              const dim = highlightNet !== null && highlightNet !== netName;
              return (
                <g
                  key={`${netName}-${i}`}
                  onMouseEnter={() => onHoverNet?.(netName)}
                  onMouseLeave={() => onHoverNet?.(null)}
                  onContextMenu={!sim && onContextWire ? (e) => { e.preventDefault(); e.stopPropagation(); onContextWire(netName, e.clientX, e.clientY); } : undefined}
                >
                  <path d={p.d} stroke="transparent" strokeWidth={14} style={{ cursor: 'pointer' }} />
                  <path d={p.d} stroke={highlightNet === netName ? '#3E8E5A' : p.color} strokeWidth={highlightNet === netName ? 6 : 5} opacity={dim ? 0.18 : 1} />
                </g>
              );
            }),
          )}
        </g>

        {/* Parts */}
        <g>
          {doc.layout.placements.map((pl) => {
            const lit = !!sim?.ledLit.includes(pl.ref);
            const pressed = !!sim?.pressed.includes(pl.ref);
            const isBoard = pl.ref === boardRef;
            const clickable = !!sim && libOf(doc, pl.ref) === 'button_6mm';
            const editable = !sim && !isBoard && !wiringMode; // drag to move, click to select, right-click menu
            const ex = preview && preview.ref === pl.ref ? preview.x : pl.x;
            const ey = preview && preview.ref === pl.ref ? preview.y : pl.y;
            return (
              <g
                key={pl.ref}
                data-ref={pl.ref}
                transform={`translate(${ex},${ey}) rotate(${pl.rotation})`}
                style={clickable || editable ? { cursor: editable ? 'move' : 'pointer' } : undefined}
                onPointerDown={
                  clickable
                    ? () => onPressPart?.(pl.ref)
                    : editable
                      ? (e) => beginPartDrag(e, pl)
                      : undefined
                }
                onContextMenu={editable && onContextPart ? (e) => { e.preventDefault(); e.stopPropagation(); onContextPart(pl.ref, e.clientX, e.clientY); } : undefined}
              >
                <PartBody pl={pl} doc={doc} mode={mode} lit={lit} pressed={pressed} boardOn={anyLit} />
              </g>
            );
          })}
        </g>

        {/* Pin dots + labels (+ sim badges, + wiring affordances). Hidden while moving a part (#42). */}
        {!moving && (
          <g>
            {dots.map((d) => {
              const full = `${d.ref}.${d.pin}`;
              const high = sim && d.ref === boardRef && d.pin in sim.pinHigh ? sim.pinHigh[d.pin] : undefined;
              const isPending = wiringMode && pendingPin === full;
              const isFlagged = !!flaggedPins?.includes(full);
              const isTarget = wiringMode && !!pendingPin && pendingPin !== full;
              let fill = PIN_FILL[d.role] ?? '#FFD700';
              if (isFlagged) fill = '#9E3325';
              if (isTarget) fill = '#3E8E5A';
              if (isPending) fill = '#FF8C00';
              const r = isPending ? 6 : isTarget || isFlagged ? 5 : 4;
              return (
                <g key={full}>
                  {wiringMode && onPinClick && (
                    <circle cx={d.at.x} cy={d.at.y} r={14} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onPinClick(full)} />
                  )}
                  {(isTarget || isPending) && <circle cx={d.at.x} cy={d.at.y} r={9} fill="none" stroke={isPending ? '#FF8C00' : '#3E8E5A'} strokeWidth={1.5} opacity={0.6} />}
                  <circle cx={d.at.x} cy={d.at.y} r={r} fill={fill} stroke="#7A6A2A" strokeWidth={0.6} className={isFlagged ? 'ob-pulse' : undefined} style={{ pointerEvents: 'none' }} />
                  {(showPinLabels || wiringMode) && high === undefined && (
                    <text x={d.at.x} y={d.at.y - 8} textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize={9} fill="#8A8174" style={{ pointerEvents: 'none' }}>
                      {d.label}
                    </text>
                  )}
                  {high !== undefined && (
                    <text x={d.at.x} y={d.at.y - 8} textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize={10} fontWeight={700} fill={high ? '#3E8E5A' : '#B5AC9C'} style={{ pointerEvents: 'none' }}>
                      {high ? 'H' : 'L'}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {/* Zoom controls */}
      <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', border: `1px solid ${t.panelBorder}`, background: t.panel }}>
        <button onClick={() => applyZoom(1.25, view.x + view.w / 2, view.y + view.h / 2)} title="Zoom out" style={{ border: 'none', background: 'transparent', padding: 8, cursor: 'pointer', color: t.ink }}>
          <Icon name="minus" size={16} />
        </button>
        <button onClick={() => { setUserAdjusted(false); setVb(null); }} title="Fit to circuit" className="ob-mono" style={{ border: 'none', background: 'transparent', padding: '8px 10px', fontSize: 12, color: t.inkSoft, cursor: 'pointer', minWidth: 52 }}>
          {zoomPct}%
        </button>
        <button onClick={() => applyZoom(1 / 1.25, view.x + view.w / 2, view.y + view.h / 2)} title="Zoom in" style={{ border: 'none', background: 'transparent', padding: 8, cursor: 'pointer', color: t.ink }}>
          <Icon name="plus" size={16} />
        </button>
      </div>
    </div>
  );
}
