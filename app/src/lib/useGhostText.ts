import { useEffect, useRef, useState } from 'react';

interface Opts {
  typeMs?: number;
  holdMs?: number;
  backMs?: number;
  gapMs?: number;
}

/**
 * Animated ghost-typewriter placeholder (BUILD_SPEC §7): types an example, holds ~3.2s,
 * backspaces, and cycles. Pass a STABLE `examples` array (module constant) to avoid restarts.
 */
export function useGhostText(examples: string[], opts: Opts = {}): string {
  const { typeMs = 45, holdMs = 3200, backMs = 25, gapMs = 450 } = opts;
  const [display, setDisplay] = useState('');
  const idx = useRef(0);
  const pos = useRef(0);
  const phase = useRef<'type' | 'hold' | 'back' | 'gap'>('type');

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const full = examples[idx.current % examples.length] ?? '';
      if (phase.current === 'type') {
        pos.current += 1;
        setDisplay(full.slice(0, pos.current));
        if (pos.current >= full.length) {
          phase.current = 'hold';
          timer = window.setTimeout(tick, holdMs);
        } else timer = window.setTimeout(tick, typeMs);
      } else if (phase.current === 'hold') {
        phase.current = 'back';
        timer = window.setTimeout(tick, backMs);
      } else if (phase.current === 'back') {
        pos.current -= 1;
        setDisplay(full.slice(0, Math.max(0, pos.current)));
        if (pos.current <= 0) {
          phase.current = 'gap';
          timer = window.setTimeout(tick, gapMs);
        } else timer = window.setTimeout(tick, backMs);
      } else {
        idx.current += 1;
        phase.current = 'type';
        timer = window.setTimeout(tick, typeMs);
      }
    };
    timer = window.setTimeout(tick, typeMs);
    return () => window.clearTimeout(timer);
  }, [examples, typeMs, holdMs, backMs, gapMs]);

  return display;
}
