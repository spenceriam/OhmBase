import { describe, expect, it } from 'vitest';
import { runGauntlet } from './run';

describe('gauntlet (fixtures)', () => {
  it('passes every reference circuit through validation, repair and routing', async () => {
    const reports = await runGauntlet({ provider: 'fixtures', quiet: true });
    const failures = reports.filter((r) => !r.pass);
    expect(failures.map((f) => `${f.id}: ${f.validationErrors.join('; ')}`)).toEqual([]);
    expect(reports.length).toBeGreaterThanOrEqual(6);

    // The repair-loop case must succeed on attempt 2 after rejecting GND5
    const traffic = reports.find((r) => r.id === 'traffic-light')!;
    expect(traffic.attempts).toBe(2);
    expect(traffic.firstAttemptNetlistMatch).toBe(false);
    expect(traffic.firstAttemptErrors.some((e) => /GND5/.test(e))).toBe(true);
    expect(traffic.finalNetlistMatch).toBe(true);

    // Ground-pin fidelity case
    const dual = reports.find((r) => r.id === 'dual-grounds')!;
    expect(dual.requiredPinsOk).toBe(true);
    expect(dual.finalNetlistMatch).toBe(true);
  });
});
