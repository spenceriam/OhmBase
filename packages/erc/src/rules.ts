import { getBoardPin, getPart, getPartPin } from '@ohmbase/library';
import { partRef, pinId } from '@ohmbase/netlist';
import type { Net, NetlistPart } from '@ohmbase/netlist';
import { isBoardPinRole, ledCurrentMa, parseOhms } from './context';
import type { ErcContext } from './context';
import { finding } from './types';
import type { ErcFinding } from './types';

type Rule = (ctx: ErcContext) => ErcFinding[];

function seriesResistorInNet(ctx: ErcContext, net: Net | undefined): NetlistPart | null {
  if (!net) return null;
  for (const full of net.pins) {
    const part = ctx.netlist.parts.find((p) => p.ref === partRef(full));
    if (part && getPart(part.lib)?.symbol === 'resistor') return part;
  }
  return null;
}

function ledDriveCurrentMa(ctx: ErcContext, led: NetlistPart): number | null {
  const def = getPart(led.lib);
  const anode = def?.pins.find((p) => p.role === 'power_in');
  if (!def || !anode) return null;
  const net = ctx.netOf(`${led.ref}.${anode.id}`);
  const resistor = seriesResistorInNet(ctx, net);
  const ohms = parseOhms(resistor?.value);
  if (!ohms) return null;
  const vcc = ctx.board?.operatingVoltage ?? 5;
  const vf = def.ratings?.vf_typ ?? 2;
  return ledCurrentMa(vcc, vf, ohms);
}

// ERC-01 — every referenced part/pin exists.
const erc01: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  for (const p of ctx.netlist.parts) {
    if (!getPart(p.lib)) {
      out.push(finding('ERC-01', 'error', { code: 'UNKNOWN_PART', refs: [p.ref], detail: { lib: p.lib } }, `Unknown part "${p.lib}" (${p.ref}).`));
    }
  }
  for (const net of ctx.netlist.nets) {
    for (const full of net.pins) {
      const ref = partRef(full);
      const pid = pinId(full);
      if (ctx.isBoardRef(ref)) {
        if (ctx.board && !getBoardPin(ctx.board, pid)) {
          out.push(finding('ERC-01', 'error', { code: 'UNKNOWN_PIN', refs: [full], detail: {} }, `Pin ${full} does not exist on ${ctx.board.name}.`));
        }
      } else {
        const def = ctx.partDefOf(ref);
        if (!def) out.push(finding('ERC-01', 'error', { code: 'UNKNOWN_REF', refs: [ref], detail: {} }, `Net references unknown part ${ref}.`));
        else if (!getPartPin(def, pid)) out.push(finding('ERC-01', 'error', { code: 'UNKNOWN_PIN', refs: [full], detail: {} }, `Pin ${full} does not exist on ${def.name}.`));
      }
    }
  }
  return out;
};

// ERC-02 — no net shorts a supply pin to ground.
const erc02: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  for (const g of ctx.groups) {
    const hasPower = g.some((p) => isBoardPinRole(ctx, p, 'power'));
    const hasGround = g.some((p) => isBoardPinRole(ctx, p, 'ground'));
    if (hasPower && hasGround) {
      out.push(finding('ERC-02', 'error', { code: 'SUPPLY_GND_SHORT', refs: g, detail: {} }, 'Power is shorted directly to ground.'));
    }
  }
  return out;
};

// ERC-03 — current-limited parts have a series resistor; computed current ≤ rating.
const erc03: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  for (const part of ctx.netlist.parts) {
    const def = getPart(part.lib);
    if (!def?.rules?.includes('needs_series_resistance')) continue;
    const anode = def.pins.find((p) => p.role === 'power_in');
    if (!anode) continue;
    const net = ctx.netOf(`${part.ref}.${anode.id}`);
    if (!seriesResistorInNet(ctx, net)) {
      out.push(finding('ERC-03', 'error', { code: 'NO_SERIES_RESISTANCE', refs: [part.ref], detail: {} }, `${part.ref} needs a series resistor to limit current.`));
      continue;
    }
    const mA = ledDriveCurrentMa(ctx, part);
    const max = def.ratings?.if_max_mA ?? 20;
    if (mA !== null && mA > max) {
      out.push(finding('ERC-03', 'error', { code: 'OVER_CURRENT', refs: [part.ref], detail: { mA: Math.round(mA), max } }, `${part.ref} would draw ~${Math.round(mA)} mA — over its ${max} mA rating.`));
    }
  }
  return out;
};

// ERC-04 — polarized parts oriented correctly (anode not on ground).
const erc04: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  for (const part of ctx.netlist.parts) {
    const def = getPart(part.lib);
    if (!def?.rules?.includes('polarized')) continue;
    const anode = def.pins.find((p) => p.polarity === '+');
    if (!anode) continue;
    const net = ctx.netOf(`${part.ref}.${anode.id}`);
    if (net && net.pins.some((p) => isBoardPinRole(ctx, p, 'ground'))) {
      out.push(finding('ERC-04', 'error', { code: 'REVERSED_POLARITY', refs: [part.ref], detail: {} }, `${part.ref} is reversed — its anode is wired to ground.`));
    }
  }
  return out;
};

// ERC-05 — plain INPUT pins must be driven (pull resistor, supply/ground, or driving net).
const erc05: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  if (!ctx.board) return out;
  for (const [pid, mode] of Object.entries(ctx.netlist.firmware_contract.pins)) {
    if (mode !== 'INPUT') continue;
    const full = `${ctx.board.ref}.${pid}`;
    const reach = ctx.reachable(full);
    const driven = [...reach].some((p) => {
      if (isBoardPinRole(ctx, p, 'power') || isBoardPinRole(ctx, p, 'ground')) return true;
      return ctx.partDefOf(partRef(p))?.symbol === 'resistor';
    });
    if (!driven) {
      out.push(finding('ERC-05', 'error', { code: 'FLOATING_INPUT', refs: [full], detail: {} }, `Input ${pid} is floating — add a pull resistor or use INPUT_PULLUP.`));
    }
  }
  return out;
};

const PWM_LIBS = new Set(['servo', 'motor_dc']);
const ANALOG_LIBS = new Set(['potentiometer', 'ldr', 'tmp36']);

// ERC-06 — pin-capability match (PWM parts on PWM pins, analog on analog pins).
const erc06: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  if (!ctx.board) return out;
  for (const part of ctx.netlist.parts) {
    const needPwm = PWM_LIBS.has(part.lib);
    const needAnalog = ANALOG_LIBS.has(part.lib);
    if (!needPwm && !needAnalog) continue;
    const def = getPart(part.lib);
    if (!def) continue;
    for (const pin of def.pins) {
      const net = ctx.netOf(`${part.ref}.${pin.id}`);
      if (!net) continue;
      for (const p of net.pins) {
        if (!ctx.isBoardRef(partRef(p))) continue;
        const bp = getBoardPin(ctx.board, pinId(p));
        if (!bp) continue;
        if (needPwm && bp.role === 'gpio' && !bp.capabilities?.pwm) {
          out.push(finding('ERC-06', 'error', { code: 'PIN_NOT_PWM', refs: [part.ref, p], detail: {} }, `${part.ref} needs a PWM pin, but ${pinId(p)} is not PWM-capable.`));
        }
        if (needAnalog && bp.role !== 'analog' && !bp.capabilities?.analogRead) {
          out.push(finding('ERC-06', 'error', { code: 'PIN_NOT_ANALOG', refs: [part.ref, p], detail: {} }, `${part.ref} needs an analog pin, but ${pinId(p)} is digital-only.`));
        }
      }
    }
  }
  return out;
};

// ERC-07 — per-pin and total current within board budget.
const erc07: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  const limits = ctx.board?.currentLimits;
  if (!limits) return out;
  let total = 0;
  for (const part of ctx.netlist.parts) {
    const mA = ledDriveCurrentMa(ctx, part);
    if (mA === null) continue;
    total += mA;
    if (mA > limits.perPin) {
      out.push(finding('ERC-07', 'error', { code: 'PIN_OVER_BUDGET', refs: [part.ref], detail: { mA: Math.round(mA), limit: limits.perPin } }, `${part.ref} draws ${Math.round(mA)} mA — over the ${limits.perPin} mA per-pin limit.`));
    }
  }
  if (total > limits.total) {
    out.push(finding('ERC-07', 'error', { code: 'TOTAL_OVER_BUDGET', refs: [], detail: { total: Math.round(total), limit: limits.total } }, `Total current ${Math.round(total)} mA exceeds the ${limits.total} mA board budget.`));
  }
  return out;
};

// ERC-08 — voltage-domain compatibility (low-voltage part fed a higher rail).
const erc08: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  const vboard = ctx.board?.operatingVoltage;
  if (!vboard) return out;
  for (const net of ctx.netlist.nets) {
    const railV = net.pins
      .map((p) => (ctx.isBoardRef(partRef(p)) ? getBoardPin(ctx.board!, pinId(p))?.voltage : undefined))
      .find((v): v is number => typeof v === 'number');
    if (railV === undefined) continue;
    for (const p of net.pins) {
      const def = ctx.partDefOf(partRef(p));
      const maxV = def?.ratings && 'max_v' in def.ratings ? (def.ratings as { max_v?: number }).max_v : undefined;
      if (typeof maxV === 'number' && railV > maxV) {
        out.push(finding('ERC-08', 'error', { code: 'VOLTAGE_DOMAIN', refs: [p], detail: { railV, maxV } }, `${partRef(p)} is rated ${maxV} V but is on a ${railV} V rail.`));
      }
    }
  }
  return out;
};

// ERC-09 — every required pin is connected.
const erc09: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  const used = new Set(ctx.netlist.nets.flatMap((n) => n.pins));
  for (const part of ctx.netlist.parts) {
    const def = getPart(part.lib);
    if (!def) continue;
    for (const pin of def.pins) {
      if (pin.required && !used.has(`${part.ref}.${pin.id}`)) {
        out.push(finding('ERC-09', 'error', { code: 'UNCONNECTED_REQUIRED_PIN', refs: [`${part.ref}.${pin.id}`], detail: {} }, `${part.ref} pin ${pin.id} is required but not connected.`));
      }
    }
  }
  return out;
};

// ERC-10 — firmware contract consistent with wiring (INPUT_PULLUP ⇒ to GND, not 5V).
const erc10: Rule = (ctx) => {
  const out: ErcFinding[] = [];
  if (!ctx.board) return out;
  for (const [pid, mode] of Object.entries(ctx.netlist.firmware_contract.pins)) {
    if (mode !== 'INPUT_PULLUP') continue;
    const reach = ctx.reachable(`${ctx.board.ref}.${pid}`);
    const reachesPower = [...reach].some((p) => isBoardPinRole(ctx, p, 'power'));
    const reachesGround = [...reach].some((p) => isBoardPinRole(ctx, p, 'ground'));
    if (reachesPower && !reachesGround) {
      out.push(finding('ERC-10', 'error', { code: 'PULLUP_TO_POWER', refs: [`${ctx.board.ref}.${pid}`], detail: {} }, `${pid} uses INPUT_PULLUP but is wired to power — it should switch to ground.`));
    }
  }
  return out;
};

export const RULES: Rule[] = [erc01, erc02, erc03, erc04, erc05, erc06, erc07, erc08, erc09, erc10];
