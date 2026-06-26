import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { AssistantChat } from './AssistantChat';
import type { Msg } from './AssistantChat';

const POS_KEY = 'ohmbase_bubble_pos_v1';

interface Pos {
  x: number;
  y: number;
}

function loadPos(): Pos | null {
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Pos;
      if (typeof p.x === 'number' && typeof p.y === 'number') return p;
    }
  } catch {
    /* ignore */
  }
  return null;
}

function RobotBubble({ color = '#FFFFFF', size = 26 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <path d="M3 4 H23 V19 H10 L5 23 V19 H3 Z" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="8" y="9.5" width="10" height="6.5" fill="none" stroke={color} strokeWidth="1.6" />
      <circle cx="11" cy="12.7" r="1.1" fill={color} />
      <circle cx="15" cy="12.7" r="1.1" fill={color} />
      <line x1="13" y1="7" x2="13" y2="9.5" stroke={color} strokeWidth="1.6" />
      <circle cx="13" cy="6.4" r="1" fill={color} />
    </svg>
  );
}

/** Draggable robot-chat-bubble that remembers its position (BUILD_SPEC §8.5). Defaults to bottom-
 *  right via CSS (no window-dims dependency); a drag switches it to absolute coordinates. */
export function FloatingAI(props: {
  messages: Msg[];
  input: string;
  setInput: (s: string) => void;
  onSend: () => void;
  busy: boolean;
  model: string;
  emptyState?: ReactNode;
}) {
  const t = useTheme();
  const [pos, setPos] = useState<Pos | null>(() => loadPos());
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ dx: number; dy: number; moved: boolean } | null>(null);

  useEffect(() => {
    function move(e: globalThis.PointerEvent) {
      if (!drag.current) return;
      drag.current.moved = true;
      setPos({ x: e.clientX - drag.current.dx, y: e.clientY - drag.current.dy });
    }
    function up() {
      if (!drag.current) return;
      const moved = drag.current.moved;
      drag.current = null;
      if (moved && pos) {
        try {
          localStorage.setItem(POS_KEY, JSON.stringify(pos));
        } catch {
          /* ignore */
        }
      } else if (!moved) {
        setOpen((o) => !o);
      }
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [pos]);

  const onDown = (e: ReactPointerEvent) => {
    const rect = btnRef.current?.getBoundingClientRect();
    const startX = pos ? pos.x : rect?.left ?? 0;
    const startY = pos ? pos.y : rect?.top ?? 0;
    if (!pos && rect) setPos({ x: rect.left, y: rect.top });
    drag.current = { dx: e.clientX - startX, dy: e.clientY - startY, moved: false };
  };

  const bubbleStyle: CSSProperties = pos
    ? { left: pos.x, top: pos.y }
    : { left: 'calc(100vw - 80px)', top: 'calc(100vh - 92px)' };

  const rect = btnRef.current?.getBoundingClientRect();
  const bx = rect ? rect.left : window.innerWidth - 80;
  const by = rect ? rect.top : window.innerHeight - 90;
  const popLeft = Math.max(16, Math.min(bx - 264, window.innerWidth - 332));
  const popTop = Math.max(16, by - 432);

  return (
    <>
      {open && (
        <div
          style={{
            position: 'fixed',
            left: popLeft,
            top: popTop,
            width: 320,
            height: 420,
            background: t.panel,
            border: `1px solid ${t.panelBorder}`,
            boxShadow: t.shadowBig,
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: `1px solid ${t.panelBorder}` }}>
            <span style={{ fontFamily: t.head, fontWeight: 700, fontSize: 14 }}>Assistant</span>
            <span className="ob-mono" style={{ fontSize: 10, color: t.faint }}>{props.model}</span>
          </div>
          <AssistantChat messages={props.messages} input={props.input} setInput={props.setInput} onSend={props.onSend} busy={props.busy} emptyState={props.emptyState} />
        </div>
      )}
      <button
        ref={btnRef}
        onPointerDown={onDown}
        title="Assistant — drag to move, click to chat"
        style={{
          position: 'fixed',
          touchAction: 'none',
          ...bubbleStyle,
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: t.accent,
          color: t.accentInk,
          border: 'none',
          boxShadow: t.shadowBig,
          zIndex: 61,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'grab',
        }}
      >
        <RobotBubble />
      </button>
    </>
  );
}
