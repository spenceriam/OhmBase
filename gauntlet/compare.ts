import { getPinType, getSpecByType, normalizePin } from '@/lib/pins/registry';

export interface CircuitLike {
  components: Array<{ id: string; type: string }>;
  connections: Array<{
    from: { componentId: string; pin: string };
    to: { componentId: string; pin: string };
  }>;
}

export interface CompareResult {
  match: boolean;
  missingNets: string[];
  extraNets: string[];
  reason?: string;
}

function canonicalType(type: string): string | null {
  return getSpecByType(type)?.fullType ?? null;
}

/**
 * Canonicalise a pin for netlist comparison.
 *  - all Arduino Uno ground pins are electrically the same net
 *  - aliases/case are normalised
 */
function canonicalPin(type: string, pin: string): string | null {
  const resolved = getSpecByType(type);
  if (!resolved) return null;
  const normalized = normalizePin(resolved.spec, pin);
  if (!normalized) return null;
  if (resolved.fullType === 'boards/arduino_uno' && getPinType(resolved.spec, normalized) === 'ground') {
    return 'GND';
  }
  return normalized;
}

/** Symmetric pin groups: swapping these pins does not change the circuit. */
function symmetricGroups(fullType: string): string[][] {
  if (fullType === 'passive/resistor') return [['pin1', 'pin2']];
  if (fullType === 'input/button') return [['1', '2']];
  return [];
}

function swapPin(fullType: string, pin: string): string {
  if (fullType === 'passive/resistor') {
    if (pin === 'pin1') return 'pin2';
    if (pin === 'pin2') return 'pin1';
  }
  if (fullType === 'input/button') {
    if (pin === '1') return '2';
    if (pin === '2') return '1';
  }
  return pin;
}

class UnionFind {
  private parent = new Map<string, string>();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let cur = x;
    while (this.parent.get(cur) !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

function netSignatures(
  connections: CircuitLike['connections'],
  terminalFor: (componentId: string, pin: string) => string
): string[] {
  const uf = new UnionFind();
  const active = new Set<string>();
  for (const c of connections) {
    const a = terminalFor(c.from.componentId, c.from.pin);
    const b = terminalFor(c.to.componentId, c.to.pin);
    uf.union(a, b);
    active.add(a);
    active.add(b);
  }
  const groups = new Map<string, string[]>();
  for (const terminal of active) {
    const root = uf.find(terminal);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(terminal);
  }
  return Array.from(groups.values())
    .map((g) => g.sort().join(' | '))
    .sort();
}

function* permutations<T>(items: T[]): Generator<T[]> {
  if (items.length <= 1) {
    yield items.slice();
    return;
  }
  for (let i = 0; i < items.length; i++) {
    const rest = items.slice(0, i).concat(items.slice(i + 1));
    for (const perm of permutations(rest)) {
      yield [items[i], ...perm];
    }
  }
}

function* cartesian<T>(lists: T[][]): Generator<T[]> {
  if (lists.length === 0) {
    yield [];
    return;
  }
  const [head, ...tail] = lists;
  for (const item of head) {
    for (const rest of cartesian(tail)) {
      yield [item, ...rest];
    }
  }
}

/**
 * Compare two schematics as unlabelled netlists:
 *  - component instance ids may differ
 *  - component instances of the same type may be permuted
 *  - resistor pins and button pins are symmetric
 *  - all Arduino ground pins are equivalent
 */
export function compareNetlists(expected: CircuitLike, actual: CircuitLike): CompareResult {
  const expectedByType = new Map<string, string[]>();
  const actualByType = new Map<string, string[]>();

  for (const comp of expected.components) {
    const type = canonicalType(comp.type);
    if (!type) return { match: false, missingNets: [], extraNets: [], reason: `Unknown expected type ${comp.type}` };
    if (!expectedByType.has(type)) expectedByType.set(type, []);
    expectedByType.get(type)!.push(comp.id);
  }
  for (const comp of actual.components) {
    const type = canonicalType(comp.type);
    if (!type) return { match: false, missingNets: [], extraNets: [], reason: `Unknown actual type ${comp.type}` };
    if (!actualByType.has(type)) actualByType.set(type, []);
    actualByType.get(type)!.push(comp.id);
  }

  for (const type of new Set([...expectedByType.keys(), ...actualByType.keys()])) {
    const e = expectedByType.get(type) ?? [];
    const a = actualByType.get(type) ?? [];
    if (e.length !== a.length) {
      return {
        match: false,
        missingNets: [],
        extraNets: [],
        reason: `Component count mismatch for ${type}: expected ${e.length}, got ${a.length}`,
      };
    }
  }

  const expectedTerminal = (componentId: string, pin: string): string => {
    const comp = expected.components.find((c) => c.id === componentId)!;
    const type = canonicalType(comp.type)!;
    return `${componentId}:${canonicalPin(type, pin) ?? pin}`;
  };
  const expectedNets = netSignatures(expected.connections, expectedTerminal);

  const types = Array.from(expectedByType.keys()).sort();

  // For each type, all bijections expectedIds -> actualIds
  const perTypePerms = types.map((type) => {
    const e = expectedByType.get(type)!;
    const a = actualByType.get(type)!;
    return Array.from(permutations(a)).map((perm) => ({ type, e, a: perm }));
  });

  let diagnosticMissing: string[] = [];
  let diagnosticExtra: string[] = [];
  let firstCombo = true;

  for (const combo of cartesian(perTypePerms)) {
    const expectedToActual = new Map<string, string>();
    const actualToExpected = new Map<string, string>();
    for (const { e, a } of combo) {
      e.forEach((expectedId, idx) => {
        expectedToActual.set(expectedId, a[idx]);
        actualToExpected.set(a[idx], expectedId);
      });
    }

    // Symmetry swap options per expected component
    const swapCandidates: Array<{ expectedId: string; type: string }> = [];
    for (const comp of expected.components) {
      const type = canonicalType(comp.type)!;
      if (symmetricGroups(type).length > 0) {
        swapCandidates.push({ expectedId: comp.id, type });
      }
    }
    const swapOptions = swapCandidates.map(() => [false, true]);
    const combos = swapCandidates.length > 0 ? Array.from(cartesian(swapOptions)) : [[]];

    for (const swaps of combos) {
      const swapSet = new Set<string>();
      swapCandidates.forEach((cand, idx) => {
        if (swaps[idx]) swapSet.add(cand.expectedId);
      });

      const actualTerminal = (componentId: string, pin: string): string => {
        const expectedId = actualToExpected.get(componentId)!;
        const comp = expected.components.find((c) => c.id === expectedId)!;
        const type = canonicalType(comp.type)!;
        let canonical = canonicalPin(type, pin) ?? pin;
        if (swapSet.has(expectedId)) canonical = swapPin(type, canonical);
        return `${expectedId}:${canonical}`;
      };
      const actualNets = netSignatures(actual.connections, actualTerminal);

      if (JSON.stringify(actualNets) === JSON.stringify(expectedNets)) {
        return { match: true, missingNets: [], extraNets: [] };
      }

      if (firstCombo) {
        firstCombo = false;
        const expectedSet = new Set(expectedNets);
        const actualSet = new Set(actualNets);
        diagnosticMissing = expectedNets.filter((n) => !actualSet.has(n));
        diagnosticExtra = actualNets.filter((n) => !expectedSet.has(n));
      }
    }
  }

  return { match: false, missingNets: diagnosticMissing, extraNets: diagnosticExtra };
}
