import { describe, expect, it } from 'vitest';
import { layoutSchematic } from '@/lib/layout';
import { checkLayoutInvariants } from '@/lib/layout/checks';
import { validateSchematic } from '@/lib/pins/validate';
import { getPinWorldPosition } from '@/lib/geometry/transform';
import { getSpecForComponent } from '@/lib/pins/registry';
import { routeWires } from '@/lib/routing/router';

function build(raw: any) {
  const result = validateSchematic(raw);
  expect(result.errors).toEqual([]);
  return layoutSchematic(result.schematic);
}

function pinPos(components: any[], componentId: string, pinId: string) {
  const comp = components.find((c) => c.instanceId === componentId)!;
  const spec = getSpecForComponent(comp)!.spec;
  return getPinWorldPosition(comp, spec, pinId)!;
}

function routeWiresSafe(components: any[], connections: any[]) {
  return routeWires(components, connections);
}

function bboxCenter(components: any[]) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const comp of components) {
    const spec = getSpecForComponent(comp)!.spec;
    const body = spec.body;
    minX = Math.min(minX, comp.x + body.minX);
    maxX = Math.max(maxX, comp.x + body.maxX);
    minY = Math.min(minY, comp.y + body.minY);
    maxY = Math.max(maxY, comp.y + body.maxY);
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, width: maxX - minX, height: maxY - minY };
}

describe('human-like placement', () => {
  it('lays out blink LED left-to-right: board → resistor → LED on one straight line', () => {
    const { components, connections } = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    const board = components.find((c) => c.instanceId === 'U1')!;
    const res = components.find((c) => c.instanceId === 'R1')!;
    const led = components.find((c) => c.instanceId === 'LED1')!;
    expect(res.x).toBeGreaterThan(board.x + 150);
    expect(led.x).toBeGreaterThan(res.x + 80);
    expect(led.x - res.x).toBeLessThan(160); // compact spacing

    // Every pin on the flow line shares the same y
    const rowY = pinPos(components, 'U1', 'D13').y;
    expect(pinPos(components, 'R1', 'pin1').y).toBeCloseTo(rowY, 5);
    expect(pinPos(components, 'R1', 'pin2').y).toBeCloseTo(rowY, 5);
    expect(pinPos(components, 'LED1', 'anode').y).toBeCloseTo(rowY, 5);
    // Upright LED bulb: anode (longer lead, left) sits on the row; cathode
    // (shorter lead, right) ends 8px higher.
    expect(pinPos(components, 'LED1', 'anode').y - pinPos(components, 'LED1', 'cathode').y).toBeCloseTo(8, 5);
    expect(pinPos(components, 'LED1', 'anode').x).toBeLessThan(pinPos(components, 'LED1', 'cathode').x);
    expect(pinPos(components, 'LED1', 'anode').x).toBeCloseTo(pinPos(components, 'R1', 'pin2').x + 60, 5);
    // Compact series wire gaps (60px pin-to-pin)
    expect(pinPos(components, 'R1', 'pin1').x - pinPos(components, 'U1', 'D13').x).toBeCloseTo(60, 5);
    expect(pinPos(components, 'LED1', 'anode').x - pinPos(components, 'R1', 'pin2').x).toBeCloseTo(60, 5);
    expect(checkLayoutInvariants(components, connections)).toEqual([]);

    // Routed series wires are single straight horizontal segments (0 bends)
    const routing = routeWires(components, connections);
    for (const id of ['w1', 'w2']) {
      const wire = connections.find((c) => c.id === id) ?? connections[Number(id.slice(1)) - 1];
      const routed = routing.byWireId[wire.id];
      expect(routed.points.length).toBe(2);
      expect(routed.points[0].y).toBeCloseTo(routed.points[1].y, 5);
    }
    expect(routing.junctions).toEqual([]);

    // Composition centred in the canvas
    const bb = bboxCenter(components);
    expect(Math.abs(bb.cx - 800)).toBeLessThanOrEqual(20);
    expect(Math.abs(bb.cy - 450)).toBeLessThanOrEqual(20);
  });

  it('stacks traffic-light rows exactly on the board pin rows with a shared ground trunk', () => {
    const { components, connections } = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'R2', type: 'resistor' },
        { id: 'R3', type: 'resistor' },
        { id: 'LED1', type: 'led' },
        { id: 'LED2', type: 'led' },
        { id: 'LED3', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D11' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'U1', pin: 'D10' }, to: { componentId: 'R2', pin: 'pin1' } },
        { from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'LED2', pin: 'anode' } },
        { from: { componentId: 'LED2', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'U1', pin: 'D9' }, to: { componentId: 'R3', pin: 'pin1' } },
        { from: { componentId: 'R3', pin: 'pin2' }, to: { componentId: 'LED3', pin: 'anode' } },
        { from: { componentId: 'LED3', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    expect(checkLayoutInvariants(components, connections)).toEqual([]);
    // Top row sits on D11; upright LED bulbs need ~50px row pitch so the lower
    // rows fan out from D10/D9 with a single jog at the board.
    expect(pinPos(components, 'R1', 'pin1').y).toBeCloseTo(pinPos(components, 'U1', 'D11').y, 5);
    const ys = ['R1', 'R2', 'R3'].map((id) => components.find((c) => c.instanceId === id)!.y);
    expect(ys[1] - ys[0]).toBeGreaterThanOrEqual(48);
    expect(ys[2] - ys[1]).toBeGreaterThanOrEqual(48);
    for (const i of [1, 2, 3]) {
      // Resistor -> LED anode is still a straight horizontal run
      expect(pinPos(components, `LED${i}`, 'anode').y).toBeCloseTo(pinPos(components, `R${i}`, 'pin2').y, 5);
      expect(pinPos(components, `LED${i}`, 'anode').y - pinPos(components, `LED${i}`, 'cathode').y).toBeCloseTo(8, 5);
    }
    // Routed: zero-bend R->LED rows; each wire is pin-to-pin (no wire-to-wire
    // T junctions and therefore no junction dots).
    const routing = routeWiresSafe(components, connections);
    expect(routing.warnings).toEqual([]);
    for (const c of connections) {
      const routed = routing.byWireId[c.id];
      if (c.endPinId === 'anode') expect(routed.points.length).toBe(2);
    }
    expect(routing.junctions).toEqual([]);
  });

  it('orients the button toward D2 and hangs the pull-down vertically under the signal wire', () => {
    const { components, connections } = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'BTN1', type: 'button' },
        { id: 'R1', type: 'resistor' },
        { id: 'R2', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: '5V' }, to: { componentId: 'BTN1', pin: '1' } },
        { from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'U1', pin: 'D2' } },
        { from: { componentId: 'BTN1', pin: '2' }, to: { componentId: 'R2', pin: 'pin1' } },
        { from: { componentId: 'R2', pin: 'pin2' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    const board = components.find((c) => c.instanceId === 'U1')!;
    const btn = components.find((c) => c.instanceId === 'BTN1')!;
    const r2 = components.find((c) => c.instanceId === 'R2')!;
    // Switch sits on the left beside its 5V supply pin (local 5V/GND wiring)
    expect(btn.x).toBeLessThan(board.x - 150);
    // Button rotated 180 so pin1 (5V) faces the board
    expect(btn.rotation).toBe(180);
    expect(pinPos(components, 'BTN1', '1').y).toBeCloseTo(pinPos(components, 'U1', '5V').y, 5);
    expect(pinPos(components, 'BTN1', '1').x).toBeGreaterThan(pinPos(components, 'BTN1', '2').x);
    // Pull-down is vertical under the switch signal pin, tap pin on top
    expect(r2.rotation).toBe(90);
    const r2Top = pinPos(components, 'R2', 'pin1');
    const r2Bottom = pinPos(components, 'R2', 'pin2');
    expect(r2Bottom.y - r2Top.y).toBeCloseTo(80, 5);
    expect(r2Top.y - 20).toBeCloseTo(pinPos(components, 'BTN1', '2').y, 5);
    expect(checkLayoutInvariants(components, connections)).toEqual([]);
  });

  it('rotates the potentiometer so its pins face the left-side board pins, wiper aligned with A0', () => {
    const { components, connections } = build({
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'POT1', type: 'potentiometer' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: '5V' }, to: { componentId: 'POT1', pin: 'VCC' } },
        { from: { componentId: 'POT1', pin: 'GND' }, to: { componentId: 'U1', pin: 'GND' } },
        { from: { componentId: 'POT1', pin: 'WIPER' }, to: { componentId: 'U1', pin: 'A0' } },
        { from: { componentId: 'U1', pin: 'D9' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    });
    const board = components.find((c) => c.instanceId === 'U1')!;
    const pot = components.find((c) => c.instanceId === 'POT1')!;
    const led = components.find((c) => c.instanceId === 'LED1')!;
    expect(pot.x).toBeLessThan(board.x - 150);
    expect(pot.rotation).toBe(270);
    expect(led.x).toBeGreaterThan(board.x + 300);
    // Wiper is on the A0 row and 60px from the board pin, pins face right
    const wiper = pinPos(components, 'POT1', 'WIPER');
    expect(wiper.y).toBeCloseTo(pinPos(components, 'U1', 'A0').y, 5);
    expect(pinPos(components, 'U1', 'A0').x - wiper.x).toBeCloseTo(60, 5);
    expect(pinPos(components, 'POT1', 'VCC').x).toBeGreaterThan(pot.x);
    // With only one ground pin referenced, the pot's ground is rewired to the
    // nearest left-side board ground pin (no loop over the board).
    const potGround = connections.find(
      (c) => c.startComponentId === 'POT1' && c.startPinId === 'GND'
    )!;
    expect(potGround.endComponentId).toBe('U1');
    expect(['GND_1', 'GND_2']).toContain(potGround.endPinId);
    expect(checkLayoutInvariants(components, connections)).toEqual([]);
  });

  it('flows a battery circuit left-to-right with the LED on the positive row and a rectangular return', () => {
    const { components, connections } = build({
      components: [
        { id: 'B1', type: 'battery_9v' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'B1', pin: 'positive' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'B1', pin: 'negative' } },
      ],
    });
    const batt = components.find((c) => c.instanceId === 'B1')!;
    const res = components.find((c) => c.instanceId === 'R1')!;
    const led = components.find((c) => c.instanceId === 'LED1')!;
    expect(res.x).toBeGreaterThan(batt.x + 60);
    expect(led.x).toBeGreaterThan(res.x + 80);
    // Chain sits on the positive pin's escape row
    const rowY = pinPos(components, 'B1', 'positive').y - 20;
    expect(pinPos(components, 'R1', 'pin1').y).toBeCloseTo(rowY, 5);
    expect(pinPos(components, 'LED1', 'anode').y).toBeCloseTo(rowY, 5);
    // Both 9V snap posts are on top (real battery), positive to the right of negative
    expect(pinPos(components, 'B1', 'negative').y).toBeCloseTo(pinPos(components, 'B1', 'positive').y, 5);
    expect(pinPos(components, 'B1', 'positive').x).toBeGreaterThan(pinPos(components, 'B1', 'negative').x);
    expect(checkLayoutInvariants(components, connections)).toEqual([]);

    const routing = routeWires(components, connections);
    // Positive rises out of the top pin then runs straight into the resistor (1 bend);
    // resistor → LED is a single straight horizontal wire (0 bends).
    expect(routing.byWireId[connections[0].id].points.length).toBe(3);
    expect(routing.byWireId[connections[1].id].points.length).toBe(2);
    // Return wire runs below the battery to the negative pin (no crossing hops)
    expect(routing.byWireId[connections[2].id].points.length).toBeGreaterThanOrEqual(3);
    expect(routing.byWireId[connections[2].id].hops).toEqual([]);
  });

  it('is deterministic', () => {
    const raw = {
      components: [
        { id: 'U1', type: 'arduino_uno' },
        { id: 'R1', type: 'resistor' },
        { id: 'LED1', type: 'led' },
      ],
      connections: [
        { from: { componentId: 'U1', pin: 'D13' }, to: { componentId: 'R1', pin: 'pin1' } },
        { from: { componentId: 'R1', pin: 'pin2' }, to: { componentId: 'LED1', pin: 'anode' } },
        { from: { componentId: 'LED1', pin: 'cathode' }, to: { componentId: 'U1', pin: 'GND' } },
      ],
    };
    const a = build(raw);
    const b = build(raw);
    expect(a).toEqual(b);
  });
});
