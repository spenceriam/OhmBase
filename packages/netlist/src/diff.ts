// Apply a NetlistDiff to a base netlist, producing a new netlist (pure, immutable).
import type { Netlist, NetlistDiff } from './index';

export function applyDiff(base: Netlist, diff: NetlistDiff): Netlist {
  let parts = [...base.parts];
  if (diff.remove_parts) {
    const drop = new Set(diff.remove_parts);
    parts = parts.filter((p) => !drop.has(p.ref));
  }
  if (diff.add_parts) parts = [...parts, ...diff.add_parts];
  if (diff.set_values) {
    const v = diff.set_values;
    parts = parts.map((p) => (p.ref in v ? { ...p, value: v[p.ref] } : p));
  }

  let nets = [...base.nets];
  if (diff.remove_nets) {
    const drop = new Set(diff.remove_nets);
    nets = nets.filter((n) => !drop.has(n.name));
  }
  if (diff.modify_nets) {
    const m = new Map(diff.modify_nets.map((n) => [n.name, n]));
    nets = nets.map((n) => m.get(n.name) ?? n);
  }
  if (diff.add_nets) nets = [...nets, ...diff.add_nets];

  const pins = { ...base.firmware_contract.pins };
  if (diff.firmware_patch) {
    for (const [k, mode] of Object.entries(diff.firmware_patch)) {
      if (mode) pins[k] = mode;
    }
  }

  return { ...base, parts, nets, firmware_contract: { pins } };
}

/**
 * Remove a part and prune it from every net, dropping nets that fall below two pins (a single
 * remaining pin is no longer a connection). Pure; used by the canvas right-click delete.
 */
export function removePart(base: Netlist, ref: string): Netlist {
  const stripped = applyDiff(base, { remove_parts: [ref] });
  const nets = stripped.nets
    .map((n) => ({ ...n, pins: n.pins.filter((p) => p.split('.')[0] !== ref) }))
    .filter((n) => n.pins.length >= 2);
  return { ...stripped, nets };
}
