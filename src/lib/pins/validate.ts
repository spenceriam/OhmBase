import {
  defaultWireColorForPins,
  getPinType,
  getSpecByType,
  normalizePin,
  type ResolvedSpec,
} from './registry';
import { normalizeAngle } from '@/lib/geometry/transform';

export interface RawComponent {
  id?: string;
  type: string;
  position?: { x: number; y: number };
  rotation?: number;
  properties?: Record<string, any>;
}

export interface RawConnection {
  id?: string;
  from: { componentId: string; pin: string };
  to: { componentId: string; pin: string };
  color?: string;
}

export interface RawSchematic {
  components: RawComponent[];
  connections: RawConnection[];
}

export interface NormalizedComponent {
  id: string;
  type: string;
  position?: { x: number; y: number };
  rotation: number;
  properties?: Record<string, any>;
}

export interface NormalizedConnection {
  id: string;
  from: { componentId: string; pin: string };
  to: { componentId: string; pin: string };
  color: string;
}

export interface NormalizedSchematic {
  components: NormalizedComponent[];
  connections: NormalizedConnection[];
}

export interface ValidationResult {
  schematic: NormalizedSchematic;
  warnings: string[];
  errors: string[];
}

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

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

interface PinRef {
  componentId: string;
  componentType: string;
  componentName: string;
  pinId: string;
  pinType: string;
}

/**
 * Validate and repair AI-generated schematic output:
 *  - normalises component types and pin names against the canonical registry
 *  - drops (and reports) connections with unknown components or pins
 *  - runs basic electrical rule checks (ERC)
 */
export function validateSchematic(raw: RawSchematic): ValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];
  const schematic: NormalizedSchematic = { components: [], connections: [] };

  if (!raw || !Array.isArray(raw.components) || !Array.isArray(raw.connections)) {
    return {
      schematic,
      warnings,
      errors: ['AI output is missing components or connections arrays.'],
    };
  }

  // --- Components ----------------------------------------------------------
  const idToComponent = new Map<string, { component: NormalizedComponent; resolved: ResolvedSpec }>();
  const usedIds = new Set<string>();

  for (let i = 0; i < raw.components.length; i++) {
    const comp = raw.components[i];
    if (!comp || typeof comp.type !== 'string') {
      errors.push(`Component #${i + 1} has no type and was dropped.`);
      continue;
    }
    const resolved = getSpecByType(comp.type);
    if (!resolved) {
      errors.push(`Unknown component type "${comp.type}" was dropped.`);
      continue;
    }
    let id = typeof comp.id === 'string' && comp.id.trim() ? comp.id.trim() : `${resolved.id}_${i + 1}`;
    while (usedIds.has(id)) id = `${id}_${i + 1}`;
    usedIds.add(id);

    const component: NormalizedComponent = {
      id,
      type: resolved.fullType,
      ...(comp.position ? { position: comp.position } : {}),
      rotation: normalizeAngle(comp.rotation),
      ...(comp.properties ? { properties: comp.properties } : {}),
    };
    schematic.components.push(component);
    idToComponent.set(id, { component, resolved });
  }

  // --- Connections ---------------------------------------------------------
  const seenEndpoints = new Set<string>();
  const endpointKey = (a: string, ap: string, b: string, bp: string) => {
    const left = `${a}::${ap}`;
    const right = `${b}::${bp}`;
    return left < right ? `${left}<->${right}` : `${right}<->${left}`;
  };

  for (let i = 0; i < raw.connections.length; i++) {
    const conn = raw.connections[i];
    if (!conn?.from || !conn?.to) {
      errors.push(`Connection #${i + 1} is malformed and was dropped.`);
      continue;
    }
    const fromEntry = idToComponent.get(conn.from.componentId);
    const toEntry = idToComponent.get(conn.to.componentId);
    if (!fromEntry || !toEntry) {
      const missing = !fromEntry ? conn.from.componentId : conn.to.componentId;
      errors.push(
        `Dropped connection #${i + 1}: component "${missing}" does not exist in the schematic.`
      );
      continue;
    }

    const fromPin = normalizePin(fromEntry.resolved.spec, conn.from.pin);
    const toPin = normalizePin(toEntry.resolved.spec, conn.to.pin);
    if (!fromPin || !toPin) {
      const details = [
        !fromPin ? `"${conn.from.pin}" is not a pin on ${fromEntry.resolved.id} (${conn.from.componentId})` : null,
        !toPin ? `"${conn.to.pin}" is not a pin on ${toEntry.resolved.id} (${conn.to.componentId})` : null,
      ]
        .filter(Boolean)
        .join('; ');
      errors.push(`Dropped connection #${i + 1}: ${details}.`);
      continue;
    }

    if (conn.from.componentId === conn.to.componentId && fromPin === toPin) {
      warnings.push(`Dropped connection #${i + 1}: pin connected to itself.`);
      continue;
    }

    const key = endpointKey(conn.from.componentId, fromPin, conn.to.componentId, toPin);
    if (seenEndpoints.has(key)) {
      warnings.push(
        `Dropped duplicate connection between ${conn.from.componentId}:${fromPin} and ${conn.to.componentId}:${toPin}.`
      );
      continue;
    }
    seenEndpoints.add(key);

    const fromType = getPinType(fromEntry.resolved.spec, fromPin);
    const toType = getPinType(toEntry.resolved.spec, toPin);
    const color = conn.color && HEX_COLOR.test(conn.color.trim())
      ? conn.color.trim()
      : defaultWireColorForPins(fromType, toType);

    schematic.connections.push({
      id: typeof conn.id === 'string' && conn.id.trim() ? conn.id.trim() : `w${schematic.connections.length + 1}`,
      from: { componentId: conn.from.componentId, pin: fromPin },
      to: { componentId: conn.to.componentId, pin: toPin },
      color,
    });
  }

  // --- Electrical rule checks (ERC) ---------------------------------------
  const uf = new UnionFind();
  const pinRefs = new Map<string, PinRef>();
  for (const comp of schematic.components) {
    const resolved = idToComponent.get(comp.id)!.resolved;
    for (const pin of Object.values(resolved.spec.pinDefs ?? {})) {
      const key = `${comp.id}::${pin.id}`;
      pinRefs.set(key, {
        componentId: comp.id,
        componentType: resolved.id,
        componentName: resolved.spec.name,
        pinId: pin.id,
        pinType: pin.type,
      });
      uf.find(key);
    }
  }
  for (const conn of schematic.connections) {
    uf.union(`${conn.from.componentId}::${conn.from.pin}`, `${conn.to.componentId}::${conn.to.pin}`);
  }

  const nets = new Map<string, PinRef[]>();
  for (const [key, ref] of pinRefs) {
    const root = uf.find(key);
    if (!nets.has(root)) nets.set(root, []);
    nets.get(root)!.push(ref);
  }

  // One consistent wire colour per electrical channel:
  //  - a series channel (board pin → resistor → LED) shares one signal colour
  //  - ground is charcoal, power is red, analog is green
  //  - only real connected channels consume palette entries
  const SIGNAL_PALETTE = ['#2563EB', '#2F9E44', '#F59F00', '#7048E8', '#0CA678', '#F76707'];
  const channelUf = new UnionFind();
  for (const [compId, entry] of idToComponent) {
    if (entry.resolved.fullType !== 'passive/resistor') continue;
    const spec = entry.resolved.spec;
    if (!spec.pinDefs?.pin1 || !spec.pinDefs?.pin2) continue;
    const r1 = uf.find(`${compId}::pin1`);
    const r2 = uf.find(`${compId}::pin2`);
    const types1 = (nets.get(r1) ?? []).map((p) => p.pinType);
    const types2 = (nets.get(r2) ?? []).map((p) => p.pinType);
    // Never merge a pulldown/pullup into the signal channel via ground
    if (types1.includes('ground') || types2.includes('ground')) continue;
    channelUf.union(r1, r2);
  }

  const connectedNetRoots = new Set<string>();
  for (const [root, pins] of nets) {
    if (pins.length >= 2) connectedNetRoots.add(root);
  }

  const channelColor = new Map<string, string>();
  const netColorByRoot = new Map<string, string>();
  let signalColorIndex = 0;
  for (const root of connectedNetRoots) {
    const channelRoot = channelUf.find(root);
    let color = channelColor.get(channelRoot);
    if (!color) {
      // Gather all pin types across the whole channel
      const types: string[] = [];
      for (const other of connectedNetRoots) {
        if (channelUf.find(other) === channelRoot) {
          for (const p of nets.get(other) ?? []) types.push(p.pinType);
        }
      }
      if (types.includes('ground')) color = '#1F2937';
      else if (types.includes('power')) color = '#E03131';
      else if (types.includes('analog')) color = '#2F9E44';
      else {
        color = SIGNAL_PALETTE[signalColorIndex % SIGNAL_PALETTE.length];
        signalColorIndex++;
      }
      channelColor.set(channelRoot, color);
    }
    netColorByRoot.set(root, color);
  }
  for (const conn of schematic.connections) {
    const root = uf.find(`${conn.from.componentId}::${conn.from.pin}`);
    conn.color = netColorByRoot.get(root) ?? conn.color;
  }

  for (const pins of nets.values()) {
    if (pins.length < 2) continue;
    const label = pins.map((p) => `${p.componentId}:${p.pinId}`).join(' — ');

    const hasPower = pins.some((p) => p.pinType === 'power');
    const hasGround = pins.some((p) => p.pinType === 'ground');
    if (hasPower && hasGround) {
      errors.push(`Short circuit: power and ground share the same net (${label}).`);
    }

    const digitalDrivers = pins.filter((p) => p.componentType === 'arduino_uno' && p.pinType === 'digital');
    if (digitalDrivers.length > 1) {
      warnings.push(
        `Multiple Arduino digital pins are shorted together in one net (${label}).`
      );
    }
  }

  // LED current-limiting resistor check
  for (const comp of schematic.components) {
    const resolved = idToComponent.get(comp.id)!.resolved;
    if (resolved.id === 'led') {
      const anodeNet = nets.get(uf.find(`${comp.id}::anode`)) ?? [];
      const cathodeNet = nets.get(uf.find(`${comp.id}::cathode`)) ?? [];
      if (uf.find(`${comp.id}::anode`) === uf.find(`${comp.id}::cathode`)) {
        errors.push(`LED ${comp.id} has anode and cathode shorted together.`);
        continue;
      }
      const hasResistor = [...anodeNet, ...cathodeNet].some((p) => p.componentType === 'resistor');
      if (!hasResistor) {
        warnings.push(`LED ${comp.id} has no series resistor — add a current-limiting resistor.`);
      }
    }
    if (resolved.id === 'button') {
      const p1 = nets.get(uf.find(`${comp.id}::1`)) ?? [];
      const p2 = nets.get(uf.find(`${comp.id}::2`)) ?? [];
      const hasResistor = [...p1, ...p2].some((p) => p.componentType === 'resistor');
      if (!hasResistor) {
        warnings.push(`Button ${comp.id} has no pull-up or pull-down resistor.`);
      }
    }
  }

  return { schematic, warnings, errors };
}
