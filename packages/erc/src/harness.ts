import { applyDiff } from '@ohmbase/netlist';
import type { Netlist, NetlistDiff } from '@ohmbase/netlist';
import { runErc } from './run';
import type { ErcFinding, ErcReport } from './types';

/** The model's job: propose a netlist diff, optionally informed by the previous ERC errors. */
export type ProposeFn = (previousErrors: ErcFinding[]) => Promise<NetlistDiff> | NetlistDiff;

export type CheckedResult =
  | { ok: true; netlist: Netlist; report: ErcReport; attempts: number }
  | { ok: false; report: ErcReport; attempts: number };

/**
 * The hard gate (BUILD_SPEC §3): UNDERSTAND/NETLIST → RULE CHECK → retry. The model proposes a
 * diff; deterministic ERC validates it; on failure the machine errors are fed back and the model
 * retries (capped). The user never sees an unchecked circuit.
 */
export async function generateChecked(
  base: Netlist,
  propose: ProposeFn,
  maxAttempts = 3,
): Promise<CheckedResult> {
  let last: ErcReport = { pass: false, findings: [] };
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const diff = await propose(last.findings);
    const candidate = applyDiff(base, diff);
    last = runErc(candidate);
    if (last.pass) return { ok: true, netlist: candidate, report: last, attempts: attempt };
  }
  return { ok: false, report: last, attempts: maxAttempts };
}
