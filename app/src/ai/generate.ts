import { emptyNetlist } from '@ohmbase/netlist';
import { generateChecked } from '@ohmbase/erc';
import type { Board, Layout, Netlist } from '@ohmbase/netlist';
import type { ErcReport } from '@ohmbase/erc';
import { autoLayout } from '../features/canvas/autoLayout';
import type { AiProvider } from './providers';

export type Stage = 'understanding' | 'rulecheck' | 'routing' | 'done' | 'error';

export type GenResult =
  | { ok: true; netlist: Netlist; layout: Layout; report: ErcReport; attempts: number }
  | { ok: false; report: ErcReport; attempts: number };

/**
 * The generation pipeline (BUILD_SPEC §9): UNDERSTAND → NETLIST → RULE CHECK (gate, retry) → ROUTE.
 * The model only fills the netlist; deterministic ERC validates and the router lays it out.
 */
export async function generateCircuit(opts: {
  prompt: string;
  board: Board;
  provider: AiProvider;
  imageDataUrl?: string;
  onStage?: (s: Stage) => void;
}): Promise<GenResult> {
  const { prompt, board, provider, imageDataUrl, onStage } = opts;
  onStage?.('understanding');
  const base = emptyNetlist(board, prompt);

  const checked = await generateChecked(
    base,
    (prev) => {
      onStage?.('rulecheck');
      return provider.propose(prompt, board, prev, imageDataUrl);
    },
    3,
  );

  if (!checked.ok) {
    onStage?.('error');
    return { ok: false, report: checked.report, attempts: checked.attempts };
  }

  onStage?.('routing');
  const layout = autoLayout(checked.netlist);
  onStage?.('done');
  return { ok: true, netlist: checked.netlist, layout, report: checked.report, attempts: checked.attempts };
}
