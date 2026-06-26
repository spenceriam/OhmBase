// Net-graph utilities: parse pin references and compute equipotential groups (union-find).
import type { Netlist } from './index';

/** "UNO.D13" -> "UNO" */
export function partRef(pin: string): string {
  const i = pin.indexOf('.');
  return i >= 0 ? pin.slice(0, i) : pin;
}

/** "UNO.D13" -> "D13" */
export function pinId(pin: string): string {
  const i = pin.indexOf('.');
  return i >= 0 ? pin.slice(i + 1) : pin;
}

/**
 * Group every referenced pin into equipotential sets. Pins listed in the same net are joined;
 * a pin appearing in two nets merges those nets (e.g. a shared GND). Used by ERC (shorts,
 * floating inputs) and by net-highlight in the canvas.
 */
export function equipotentialGroups(nl: Netlist): string[][] {
  const parent = new Map<string, string>();

  function find(x: string): string {
    let root = x;
    while (parent.get(root) !== root) root = parent.get(root) as string;
    let cur = x;
    while (parent.get(cur) !== root) {
      const next = parent.get(cur) as string;
      parent.set(cur, root);
      cur = next;
    }
    return root;
  }

  function union(a: string, b: string): void {
    parent.set(find(a), find(b));
  }

  const ensure = (p: string): void => {
    if (!parent.has(p)) parent.set(p, p);
  };

  for (const net of nl.nets) {
    net.pins.forEach(ensure);
    for (let i = 1; i < net.pins.length; i++) union(net.pins[0] as string, net.pins[i] as string);
  }

  const groups = new Map<string, string[]>();
  for (const p of parent.keys()) {
    const r = find(p);
    const arr = groups.get(r) ?? [];
    arr.push(p);
    groups.set(r, arr);
  }
  return [...groups.values()];
}
