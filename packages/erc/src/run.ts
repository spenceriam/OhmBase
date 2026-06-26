import { buildContext } from './context';
import { RULES } from './rules';
import type { Netlist } from '@ohmbase/netlist';
import type { ErcReport } from './types';

/**
 * Run all 10 ERC rules over a netlist. ERC-01 (structural) runs first and short-circuits — if the
 * netlist references unknown parts/pins, the other rules can't trust the data. `pass` is true only
 * when there are no error-severity findings.
 */
export function runErc(netlist: Netlist): ErcReport {
  const ctx = buildContext(netlist);
  const structural = RULES[0]!(ctx);
  if (structural.length > 0) return { pass: false, findings: structural };

  const findings = RULES.slice(1).flatMap((rule) => rule(ctx));
  const pass = findings.every((f) => f.severity !== 'error');
  return { pass, findings };
}
