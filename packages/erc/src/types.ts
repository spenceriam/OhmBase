// ERC finding types. Each rule returns a machine-readable error (fed back to the model on retry)
// AND a human explanation (shown as a friendly flag). BUILD_SPEC §10.

export type ErcRuleId =
  | 'ERC-01' | 'ERC-02' | 'ERC-03' | 'ERC-04' | 'ERC-05'
  | 'ERC-06' | 'ERC-07' | 'ERC-08' | 'ERC-09' | 'ERC-10';

export type Severity = 'error' | 'warning';

export interface ErcMachine {
  code: string;
  refs: string[];
  detail: Record<string, unknown>;
}

export interface ErcFinding {
  rule: ErcRuleId;
  severity: Severity;
  machine: ErcMachine;
  human: string;
}

export interface ErcReport {
  pass: boolean;
  findings: ErcFinding[];
}

export function finding(
  rule: ErcRuleId,
  severity: Severity,
  machine: ErcMachine,
  human: string,
): ErcFinding {
  return { rule, severity, machine, human };
}
