import { getSpecByType } from '@/lib/pins/registry';
import type { NormalizedSchematic } from '@/lib/pins/validate';

export type PinState = 'HIGH' | 'LOW' | 'FLOAT';
export type ButtonState = 'open' | 'closed';

export interface SimulationInput {
  schematic: NormalizedSchematic;
  /** e.g. { "U1:D13": "HIGH" } or { "D13": "HIGH" } */
  pinStates?: Record<string, PinState>;
  /** e.g. { "BTN1": "closed" } */
  buttonStates?: Record<string, ButtonState>;
}

export interface LedReading {
  componentId: string;
  on: boolean;
  currentMa: number;
  voltageAcross: number;
  reason: string;
}

export interface SimulationResult {
  leds: LedReading[];
  netVoltages: Record<string, number>;
  warnings: string[];
}

const LED_FORWARD_VOLTAGE = 2.0;
const LED_MAX_SAFE_CURRENT_MA = 25;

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

function parseResistance(value?: string): number {
  if (!value) return 220;
  const match = /([\d.]+)\s*(k|m)?\s*(?:Ω|ohm|ohms)?/i.exec(value);
  if (!match) return 220;
  let ohms = parseFloat(match[1]);
  const unit = (match[2] ?? '').toLowerCase();
  if (unit === 'k') ohms *= 1000;
  if (unit === 'm') ohms *= 1_000_000;
  return ohms > 0 ? ohms : 220;
}

/**
 * Logic-level circuit evaluator ("simulator-lite"):
 *  - propagates supply voltages and pin states through the netlist
 *  - models closed buttons as shorts between their two pins
 *  - computes LED current through series resistors and reports on/off state
 * This is not a full AVR firmware simulator; it verifies electrical behaviour
 * of the generated wiring (and is used by the gauntlet).
 */
export function simulateCircuit(input: SimulationInput): SimulationResult {
  const { schematic } = input;
  const warnings: string[] = [];
  const uf = new UnionFind();

  // Register all pins as nodes
  const specById = new Map<string, ReturnType<typeof getSpecByType>>();
  for (const comp of schematic.components) {
    const resolved = getSpecByType(comp.type);
    specById.set(comp.id, resolved);
    if (!resolved) continue;
    for (const pin of Object.values(resolved.spec.pinDefs ?? {})) {
      uf.find(`${comp.id}::${pin.id}`);
    }
  }

  for (const conn of schematic.connections) {
    uf.union(
      `${conn.from.componentId}::${conn.from.pin}`,
      `${conn.to.componentId}::${conn.to.pin}`
    );
  }

  // Closed buttons short their two pins
  for (const comp of schematic.components) {
    if (comp.type === 'input/button' && input.buttonStates?.[comp.id] === 'closed') {
      uf.union(`${comp.id}::1`, `${comp.id}::2`);
    }
  }

  // Seed known voltages
  const rootVoltage = new Map<string, number>();
  const setVoltage = (node: string, voltage: number, label: string) => {
    const root = uf.find(node);
    const existing = rootVoltage.get(root);
    if (existing !== undefined && Math.abs(existing - voltage) > 0.01) {
      warnings.push(`Voltage conflict on ${label}: ${existing}V vs ${voltage}V.`);
      return;
    }
    rootVoltage.set(root, voltage);
  };

  for (const comp of schematic.components) {
    const resolved = getSpecByType(comp.type);
    if (!resolved) continue;
    for (const pin of Object.values(resolved.spec.pinDefs ?? {})) {
      const type = pin.type;
      if (resolved.fullType === 'boards/arduino_uno') {
        if (pin.id === '5V') setVoltage(`${comp.id}::${pin.id}`, 5, `${comp.id}:${pin.id}`);
        else if (pin.id === '3.3V') setVoltage(`${comp.id}::${pin.id}`, 3.3, `${comp.id}:${pin.id}`);
        else if (type === 'ground') setVoltage(`${comp.id}::${pin.id}`, 0, `${comp.id}:${pin.id}`);
      } else if (resolved.fullType === 'power/battery_9v') {
        if (pin.id === 'positive') setVoltage(`${comp.id}::${pin.id}`, 9, `${comp.id}:${pin.id}`);
        if (pin.id === 'negative') setVoltage(`${comp.id}::${pin.id}`, 0, `${comp.id}:${pin.id}`);
      }
    }
  }

  // Apply explicit pin states (e.g. D13 HIGH)
  for (const [key, state] of Object.entries(input.pinStates ?? {})) {
    if (state === 'FLOAT') continue;
    const voltage = state === 'HIGH' ? 5 : 0;
    let node = key;
    if (!key.includes(':')) {
      const uno = schematic.components.find((c) => getSpecByType(c.type)?.fullType === 'boards/arduino_uno');
      if (!uno) continue;
      node = `${uno.id}::${key}`;
    }
    const [compId, pinId] = node.split('::');
    const comp = schematic.components.find((c) => c.id === compId);
    const resolved = comp ? getSpecByType(comp.type) : null;
    if (!resolved || !resolved.spec.pinDefs?.[pinId]) continue;
    setVoltage(node, voltage, node);
  }

  // Resistors bridge two nets
  const resistors = schematic.components
    .filter((c) => c.type === 'passive/resistor')
    .map((c) => ({
      id: c.id,
      ohms: parseResistance(c.properties?.value as string | undefined),
      netA: uf.find(`${c.id}::pin1`),
      netB: uf.find(`${c.id}::pin2`),
    }));

  /** Find the voltage on the far side of a resistor attached to `root`. */
  const sourceThroughResistor = (root: string): { voltage: number; ohms: number } | null => {
    for (const r of resistors) {
      if (r.netA === root && rootVoltage.has(r.netB)) {
        return { voltage: rootVoltage.get(r.netB)!, ohms: r.ohms };
      }
      if (r.netB === root && rootVoltage.has(r.netA)) {
        return { voltage: rootVoltage.get(r.netA)!, ohms: r.ohms };
      }
    }
    return null;
  };

  const leds: LedReading[] = [];
  for (const comp of schematic.components) {
    if (comp.type !== 'output/led') continue;
    const anodeRoot = uf.find(`${comp.id}::anode`);
    const cathodeRoot = uf.find(`${comp.id}::cathode`);

    if (anodeRoot === cathodeRoot) {
      leds.push({
        componentId: comp.id,
        on: false,
        currentMa: 0,
        voltageAcross: 0,
        reason: 'anode and cathode are shorted together',
      });
      continue;
    }

    const anodeDirect = rootVoltage.get(anodeRoot);
    const cathodeDirect = rootVoltage.get(cathodeRoot);
    const anodeSide = anodeDirect !== undefined ? { voltage: anodeDirect, ohms: 0 } : sourceThroughResistor(anodeRoot);
    const cathodeSide =
      cathodeDirect !== undefined ? { voltage: cathodeDirect, ohms: 0 } : sourceThroughResistor(cathodeRoot);

    if (!anodeSide || !cathodeSide) {
      leds.push({
        componentId: comp.id,
        on: false,
        currentMa: 0,
        voltageAcross: 0,
        reason: 'not driven by a known voltage source',
      });
      continue;
    }

    const driveVoltage = anodeSide.voltage - cathodeSide.voltage;
    const totalOhms = anodeSide.ohms + cathodeSide.ohms;
    const voltageAcross = driveVoltage - LED_FORWARD_VOLTAGE;

    if (totalOhms <= 0) {
      if (voltageAcross > 0) {
        warnings.push(`LED ${comp.id} is driven without a current-limiting resistor.`);
      }
      leds.push({
        componentId: comp.id,
        on: voltageAcross > 0,
        currentMa: 0,
        voltageAcross: Math.max(0, voltageAcross),
        reason: 'no series resistor',
      });
      continue;
    }

    const currentMa = Math.max(0, (voltageAcross / totalOhms) * 1000);
    if (currentMa > LED_MAX_SAFE_CURRENT_MA) {
      warnings.push(
        `LED ${comp.id} current ${currentMa.toFixed(1)}mA exceeds ${LED_MAX_SAFE_CURRENT_MA}mA — increase the series resistor.`
      );
    }
    leds.push({
      componentId: comp.id,
      on: currentMa >= 1,
      currentMa: Math.round(currentMa * 10) / 10,
      voltageAcross: Math.max(0, Math.round(voltageAcross * 100) / 100),
      reason:
        voltageAcross <= 0
          ? 'voltage across LED is below forward voltage'
          : currentMa >= 1
            ? 'forward biased with current limiting'
            : 'current too low to light',
    });
  }

  const netVoltages: Record<string, number> = {};
  for (const [root, voltage] of rootVoltage) netVoltages[root] = voltage;

  return { leds, netVoltages, warnings };
}
