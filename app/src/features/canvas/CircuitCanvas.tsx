import { getBoard } from '@ohmbase/library';
import type { PartPlacement, ProjectDocument, RouteVariant } from '@ohmbase/netlist';
import type { SimState } from '@ohmbase/sim';
import { fitViewBox, pinDots } from './geometry';
import { BuzzerArt, ButtonArt, CapacitorArt, LED_COLORS, LedArt, ResistorArt, UnoArt } from './parts';
import { BoardSymbol, BuzzerSymbol, ButtonSymbol, CapacitorSymbol, LedSymbol, ResistorSymbol } from './symbols';

export type CanvasMode = 'wiring' | 'schematic';

const PIN_FILL: Record<string, string> = {
  power: '#FF6B6B',
  ground: '#666666',
  power_in: '#FFD700',
  power_out: '#666666',
};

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
  wiringMode?: boolean;
  pendingPin?: string | null;
  flaggedPins?: string[];
  onPinClick?: (pinRef: string) => void;
}) {
  const dots = pinDots(doc, wiringMode);
  const viewBox = fitViewBox(doc);
  const nets = route ? Object.entries(route.segmentsByNet) : [];
  const boardRef = getBoard(doc.board)?.ref;
  const anyLit = !!sim && sim.ledLit.length > 0;

  return (
    <svg width="100%" height="100%" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" style={{ touchAction: 'none' }}>
      {/* Wires */}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        {nets.map(([netName, paths]) =>
          paths.map((p, i) => {
            const dim = highlightNet !== null && highlightNet !== netName;
            return (
              <g key={`${netName}-${i}`} onMouseEnter={() => onHoverNet?.(netName)} onMouseLeave={() => onHoverNet?.(null)}>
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
          const clickable = !!sim && libOf(doc, pl.ref) === 'button_6mm';
          const editable = !sim && pl.ref !== boardRef;
          return (
            <g
              key={pl.ref}
              data-ref={pl.ref}
              transform={`translate(${pl.x},${pl.y}) rotate(${pl.rotation})`}
              style={clickable || editable ? { cursor: 'pointer' } : undefined}
              onPointerDown={clickable ? () => onPressPart?.(pl.ref) : undefined}
              onClick={editable && onSelectPart ? (e) => onSelectPart(pl.ref, e.clientX, e.clientY) : undefined}
            >
              <PartBody pl={pl} doc={doc} mode={mode} lit={lit} pressed={pressed} boardOn={anyLit} />
            </g>
          );
        })}
      </g>

      {/* Pin dots + labels (+ sim badges, + wiring affordances) */}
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
    </svg>
  );
}
